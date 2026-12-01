import { chromium } from 'playwright';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const BASE_URL = 'http://127.0.0.1:3000';

function createWavBuffer(durationSec, freqHz, sampleRate = 16000) {
  const numSamples = Math.floor(durationSec * sampleRate);
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const envelope = Math.min(1, i / 400, (numSamples - i) / 400);
    const val = Math.round(
      Math.sin((2 * Math.PI * freqHz * i) / sampleRate) * 14000 * envelope
    );
    buf.writeInt16LE(val, 44 + i * 2);
  }
  return buf;
}

async function createSampleFolder() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'partymode-folder-e2e-'));
  const musicDir = path.join(root, 'My Party Crate');
  const nestedDir = path.join(musicDir, 'Warmup');
  await fs.mkdir(nestedDir, { recursive: true });

  const fileA = path.join(musicDir, 'Alpha Pulse.wav');
  const fileB = path.join(nestedDir, 'Beta Horizon.wav');
  const unsupported = path.join(musicDir, 'tracklist.txt');
  const corrupt = path.join(nestedDir, 'Corrupt Track.mp3');

  await fs.writeFile(fileA, createWavBuffer(8, 220));
  await fs.writeFile(fileB, createWavBuffer(10, 330));
  await fs.writeFile(unsupported, 'Not an audio file');
  await fs.writeFile(corrupt, 'CORRUPTED MP3 BYTES NOT VALID AUDIO');

  return { root, musicDir, files: [fileA, fileB, unsupported, corrupt] };
}

async function main() {
  const sample = await createSampleFolder();
  const importedIds = [];

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const loc = msg.location()?.url || '';
        consoleErrors.push(loc ? `${msg.text()} [${loc}]` : msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Welcome Page check
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.getByText('PARTYMODE').waitFor({ timeout: 10000 });
    await page.getByText('Your Music. Your Mix. Your Control.').waitFor();
    await page.getByText('Load your music folder, choose your tracks and start mixing.').waitFor();
    await fs.mkdir('docs/screenshots', { recursive: true });
    await page.screenshot({
      path: 'docs/screenshots/welcome.png',
    });
    await page.getByRole('link', { name: 'START DJ' }).click();
    await page.waitForURL('**/dj', { timeout: 10000 });
    await page.getByTestId('deck-A').waitFor();
    await page.getByTestId('deck-B').waitFor();
    console.log('CHECK 1: Welcome Page -> START DJ -> DJ Console PASSED');

    // 2. Folder Import (nested subfolders, unsupported skipped, corrupted failed)
    const folderInput = page.getByTestId('folder-import-input');
    await folderInput.setInputFiles(sample.musicDir);

    await page.getByTestId('folder-import-summary').waitFor({ timeout: 20000 });
    const summaryText = await page.getByTestId('folder-import-summary').textContent();
    if (
      !summaryText?.includes('Found: 3 audio files') ||
      !summaryText?.includes('Imported: 2') ||
      !summaryText?.includes('Skipped: 1') ||
      !summaryText?.includes('Failed: 1')
    ) {
      throw new Error(`Unexpected folder import summary: ${summaryText}`);
    }
    console.log('CHECK 2: Folder Import (nested scan, skipped unsupported, failed corrupt) PASSED');

    // Capture imported IDs for later verification & cleanup
    const libRes = await page.evaluate(async () => {
      const r = await fetch('/api/library');
      return (await r.json()).tracks || [];
    });
    for (const title of ['Alpha Pulse', 'Beta Horizon']) {
      const match = libRes.find((t) => t.title === title);
      if (!match) throw new Error(`Missing imported track "${title}" in /api/library`);
      importedIds.push(match.id);
    }

    // Verify duplicate handling on second import of same folder
    await folderInput.setInputFiles(sample.musicDir);
    await page.getByTestId('folder-import-summary').waitFor({ timeout: 20000 });
    const dupSummary = await page.getByTestId('folder-import-summary').textContent();
    if (!dupSummary?.includes('Imported: 0') || !dupSummary?.includes('Skipped: 3')) {
      throw new Error(`Expected duplicate skipping on re-import, got: ${dupSummary}`);
    }
    console.log('CHECK 3: Duplicate detection on folder re-import PASSED');

    // 3. Persistence across page reload AND fresh browser context ("reopen app")
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Alpha Pulse').first().waitFor({ timeout: 10000 });
    await page.getByText('Beta Horizon').first().waitFor({ timeout: 10000 });

    const freshContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const freshPage = await freshContext.newPage();
    freshPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    freshPage.on('pageerror', (err) => pageErrors.push(err.message));

    await freshPage.goto(`${BASE_URL}/dj`, { waitUntil: 'networkidle' });
    await freshPage.getByText('Alpha Pulse').first().waitFor({ timeout: 10000 });
    await freshPage.getByText('Beta Horizon').first().waitFor({ timeout: 10000 });
    await context.close();
    console.log('CHECK 4: Persistent Music Library across refresh & fresh session PASSED');

    // 4. Drag and Drop tracks independently onto Deck A and Deck B
    const alphaRow = freshPage.getByTestId('library-track-row').filter({ hasText: 'Alpha Pulse' }).first();
    const betaRow = freshPage.getByTestId('library-track-row').filter({ hasText: 'Beta Horizon' }).first();

    await alphaRow.dragTo(freshPage.getByTestId('deck-A'));
    await freshPage.getByTestId('deck-A').getByRole('heading', { name: 'Alpha Pulse' }).waitFor({ timeout: 5000 });

    await betaRow.dragTo(freshPage.getByTestId('deck-B'));
    await freshPage.getByTestId('deck-B').getByRole('heading', { name: 'Beta Horizon' }).waitFor({ timeout: 5000 });
    // Confirm Deck A was NOT replaced when loading Deck B
    await freshPage.getByTestId('deck-A').getByRole('heading', { name: 'Alpha Pulse' }).waitFor();
    console.log('CHECK 5: Drag-and-drop to Deck A & Deck B independently PASSED');

    // 5. Simultaneous real playback, 3D jog wheel rotation state, independent seek / pause / stop
    await freshPage.getByRole('button', { name: 'Play Deck A' }).click();
    await freshPage.waitForTimeout(450);
    await freshPage.getByRole('button', { name: 'Pause Deck A' }).waitFor({ timeout: 5000 });

    const jogASpin1 = await freshPage.getByTestId('jog-wheel-A').getAttribute('data-spinning');
    const jogAAngle1 = Number(await freshPage.getByTestId('jog-wheel-A').getAttribute('data-rotation-angle'));
    const jogBSpinIdle = await freshPage.getByTestId('jog-wheel-B').getAttribute('data-spinning');
    const jogBAngleIdle = Number(await freshPage.getByTestId('jog-wheel-B').getAttribute('data-rotation-angle'));
    if (jogASpin1 !== 'true' || jogAAngle1 <= 0 || jogBSpinIdle !== 'false' || jogBAngleIdle !== 0) {
      throw new Error(
        `Expected Deck A spinning (>0deg) while Deck B stationary (0deg), got A=(${jogASpin1}, ${jogAAngle1}) B=(${jogBSpinIdle}, ${jogBAngleIdle})`
      );
    }

    // Start Deck B simultaneously and capture full console screenshot
    await freshPage.getByRole('button', { name: 'Play Deck B' }).click();
    await freshPage.waitForTimeout(600);
    await freshPage.getByRole('button', { name: 'Pause Deck B' }).waitFor({ timeout: 5000 });
    const jogBSpin2 = await freshPage.getByTestId('jog-wheel-B').getAttribute('data-spinning');
    const jogBAngle2 = Number(await freshPage.getByTestId('jog-wheel-B').getAttribute('data-rotation-angle'));
    if (jogBSpin2 !== 'true' || jogBAngle2 <= 0) {
      throw new Error(`Expected Deck B spinning (>0deg), got (${jogBSpin2}, ${jogBAngle2})`);
    }
    await freshPage.screenshot({
      path: 'docs/screenshots/dj-console.png',
    });

    // Seek Deck A and ensure Deck B keeps playing uninterrupted
    await freshPage.getByRole('slider', { name: 'Seek Deck A' }).fill('4');
    await freshPage.waitForTimeout(250);
    const timeA = await freshPage.getByTestId('deck-A-current-time').textContent();
    if (timeA === '0:00') {
      throw new Error(`Expected Deck A seek to update currentTime away from 0:00, got ${timeA}`);
    }

    // Pause Deck A -> Deck A platter stops without resetting to 0; Deck B must still be playing
    await freshPage.getByRole('button', { name: 'Pause Deck A' }).click();
    await freshPage.getByRole('button', { name: 'Play Deck A' }).waitFor();
    await freshPage.waitForTimeout(150);
    const jogASpinPaused = await freshPage.getByTestId('jog-wheel-A').getAttribute('data-spinning');
    const jogAAnglePaused = Number(await freshPage.getByTestId('jog-wheel-A').getAttribute('data-rotation-angle'));
    if (jogASpinPaused !== 'false' || jogAAnglePaused === 0) {
      throw new Error(`Expected Deck A paused to hold non-zero angle, got (${jogASpinPaused}, ${jogAAnglePaused})`);
    }
    await freshPage.getByRole('button', { name: 'Pause Deck B' }).waitFor();

    // Stop Deck B independently -> platter returns to 0
    await freshPage.getByRole('button', { name: 'Stop Deck B' }).click();
    await freshPage.waitForTimeout(200);
    const stopTimeB = await freshPage.getByTestId('deck-B-current-time').textContent();
    const jogBAngleStopped = Number(await freshPage.getByTestId('jog-wheel-B').getAttribute('data-rotation-angle'));
    if (stopTimeB !== '0:00' || jogBAngleStopped !== 0) {
      throw new Error(`Expected Stop Deck B to reset time & platter to 0, got time=${stopTimeB}, angle=${jogBAngleStopped}`);
    }
    console.log('CHECK 6: Simultaneous dual-deck playback, 3D jog rotation & independent seek/pause/stop PASSED');

    // 6. Central Mixer: Vertical channel volume faders, Crossfader & Master Volume
    await freshPage.getByTestId('deck-A-volume-slider').fill('0.72');
    await freshPage.getByTestId('deck-B-volume-slider').fill('0.84');
    if ((await freshPage.getByTestId('deck-A-volume-slider').inputValue()) !== '0.72' ||
        (await freshPage.getByTestId('deck-B-volume-slider').inputValue()) !== '0.84') {
      throw new Error('Vertical channel volume faders did not update');
    }
    const cf = freshPage.getByTestId('crossfader-slider');
    await cf.fill('0');
    if ((await freshPage.getByTestId('crossfade-gain-a').textContent()) !== '100%' ||
        (await freshPage.getByTestId('crossfade-gain-b').textContent()) !== '0%') {
      throw new Error('Crossfader full-left gain check failed');
    }

    await cf.fill('0.5');
    if ((await freshPage.getByTestId('crossfade-gain-a').textContent()) !== '71%' ||
        (await freshPage.getByTestId('crossfade-gain-b').textContent()) !== '71%') {
      throw new Error('Crossfader center equal-power gain check failed');
    }

    await cf.fill('1');
    if ((await freshPage.getByTestId('crossfade-gain-a').textContent()) !== '0%' ||
        (await freshPage.getByTestId('crossfade-gain-b').textContent()) !== '100%') {
      throw new Error('Crossfader full-right gain check failed');
    }

    await freshPage.getByTestId('master-volume-slider').fill('0.65');
    if ((await freshPage.getByTestId('master-volume-value').textContent()) !== '65%') {
      throw new Error('Master volume readout check failed');
    }
    // Crossfader remained untouched when changing Master Volume
    if ((await cf.inputValue()) !== '1') {
      throw new Error('Master volume unexpectedly changed crossfader position');
    }
    console.log('CHECK 7: Central Equal-Power Crossfader & Independent Master Volume PASSED');

    // 7. Search, Sort, Track Delete with Confirmation, and Responsive viewport check
    await freshPage.getByLabel('Search music library').fill('Alpha');
    await freshPage.getByTestId('library-track-row').filter({ hasText: 'Alpha Pulse' }).first().click();
    await freshPage.getByRole('button', { name: 'Delete Alpha Pulse' }).click();
    await freshPage.getByRole('button', { name: 'Confirm' }).click();
    await freshPage.waitForTimeout(300);

    await freshPage.getByLabel('Search music library').fill('');
    const alphaCountAfterDelete = await freshPage
      .getByTestId('library-track-row')
      .filter({ hasText: 'Alpha Pulse' })
      .count();
    if (alphaCountAfterDelete !== 0) {
      throw new Error('Expected deleted track to disappear from library');
    }

    // Delete second test track too cleanly via UI
    await freshPage.getByTestId('library-track-row').filter({ hasText: 'Beta Horizon' }).first().click();
    await freshPage.getByRole('button', { name: 'Delete Beta Horizon' }).click();
    await freshPage.getByRole('button', { name: 'Confirm' }).click();
    await freshPage.waitForTimeout(300);

    // Check responsive viewport
    await freshPage.setViewportSize({ width: 390, height: 844 });
    await freshPage.getByTestId('deck-A').waitFor();
    await freshPage.getByTestId('crossfader-slider').waitFor();

    console.log('CHECK 8: Search, Delete confirmation & Responsive layout PASSED');
    // Filter out expected 422 responses generated by intentionally uploading Corrupt Track.mp3 in checks 2 & 3
    const unexpectedConsoleErrors = consoleErrors.filter(
      (msg) => !msg.includes('422 (Unprocessable Entity)')
    );
    console.log('SUMMARY:', { pageErrors, unexpectedConsoleErrors });

    if (pageErrors.length > 0 || unexpectedConsoleErrors.length > 0) {
      throw new Error(
        `Runtime errors detected: pageErrors=${JSON.stringify(pageErrors)}, unexpectedConsoleErrors=${JSON.stringify(unexpectedConsoleErrors)}`
      );
    }

    await freshContext.close();
  } finally {
    // Cleanup any remaining imported test tracks & temp folder
    if (importedIds.length > 0) {
      for (const id of importedIds) {
        await fetch(`${BASE_URL}/api/library/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }).catch(() => undefined);
      }
    }
    await browser.close();
    await fs.rm(sample.root, { recursive: true, force: true }).catch(() => undefined);
  }
}

main().catch((err) => {
  console.error('E2E FAILED:', err);
  process.exit(1);
});
