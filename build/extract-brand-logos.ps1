# JANTEEZ - 2x4 Marka Logo Grid -> 8 Seffaf 2x Retina WebP (public/assets/brands/*.webp)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Pub  = Join-Path $Root 'public'
$OutDir = Join-Path $Pub 'assets\brands'
$SrcImg = 'C:\Users\pc\.gemini\antigravity\brain\2c257b28-8579-412a-a043-08c59df67b52\.user_uploaded\media_1797819859727_11eb218a.jpg'

if (-not (Test-Path $SrcImg)) { throw "Kaynak gorsel bulunamadi: $SrcImg" }
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }
$srcBytes = [IO.File]::ReadAllBytes($SrcImg)

$port = 18993
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()

$html = @"
<!doctype html><meta charset="utf-8"><title>extract-brands</title><body><script>
const cells = [
  { col: 0, row: 0, slug: 'bbs', mode: 'global' },
  { col: 1, row: 0, slug: 'hre', mode: 'flood' },
  { col: 0, row: 1, slug: 'oz-racing', mode: 'global' },
  { col: 1, row: 1, slug: 'enkei', mode: 'global' },
  { col: 0, row: 2, slug: 'vossen', mode: 'global' },
  { col: 1, row: 2, slug: 'rotiform', mode: 'global' },
  { col: 0, row: 3, slug: 'arceo', mode: 'global' },
  { col: 1, row: 3, slug: 'cms', mode: 'global' }
];

(async () => {
  try {
    const img = new Image();
    img.src = '/src/grid.jpg';
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const fc = document.createElement('canvas');
    fc.width = W; fc.height = H;
    const fctx = fc.getContext('2d', { willReadFrequently: true });
    fctx.drawImage(img, 0, 0);
    const fd = fctx.getImageData(0, 0, W, H).data;

    // Auto-detect vertical & horizontal grey divider lines in the 2x4 grid
    const rowBright = (y) => {
      let s = 0, step = 4, n = 0;
      for (let x = 20; x < W - 20; x += step) {
        const i = (y * W + x) * 4;
        // Count pixels that are slightly lighter than dark charcoal (~16) and neutral
        const mx = Math.max(fd[i], fd[i+1], fd[i+2]);
        if (mx > 30 && mx < 90) { s++; }
        n++;
      }
      return s / n;
    };
    const colBright = (x) => {
      let s = 0, step = 4, n = 0;
      for (let y = 20; y < H - 20; y += step) {
        const i = (y * W + x) * 4;
        const mx = Math.max(fd[i], fd[i+1], fd[i+2]);
        if (mx > 30 && mx < 90) { s++; }
        n++;
      }
      return s / n;
    };

    const findPeak = (fn, start, end) => {
      let best = Math.round((start + end) / 2), bestVal = -1;
      for (let p = start; p <= end; p++) {
        const v = fn(p);
        if (v > bestVal) { bestVal = v; best = p; }
      }
      return best;
    };

    const vx = findPeak(colBright, Math.round(W * 0.44), Math.round(W * 0.56));
    const hy1 = findPeak(rowBright, Math.round(H * 0.21), Math.round(H * 0.36));
    const hy2 = findPeak(rowBright, Math.round(H * 0.46), Math.round(H * 0.60));
    const hy3 = findPeak(rowBright, Math.round(H * 0.70), Math.round(H * 0.84));
    const xBounds = [0, vx, W];
    const yBounds = [0, hy1, hy2, hy3, H];
    const inset = 12;

    for (const cell of cells) {
      const sx = xBounds[cell.col] + (cell.col === 0 ? 4 : inset);
      const ex = xBounds[cell.col + 1] - (cell.col === 1 ? 4 : inset);
      const sy = yBounds[cell.row] + (cell.row === 0 ? 4 : inset);
      let ey = yBounds[cell.row + 1] - (cell.row === 3 ? 4 : inset);
      if (cell.slug === 'hre') {
        ey = yBounds[1] - Math.round((yBounds[1] - yBounds[0]) * 0.20);
      }
      const sw = Math.max(10, ex - sx);
      const sh = Math.max(10, ey - sy);

      const c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const im = ctx.getImageData(0, 0, sw, sh);
      const d = im.data;

      // Sample cell corner background
      let bgR = 0, bgG = 0, bgB = 0, n = 0;
      const corners = [[2,2],[sw-3,2],[2,sh-3],[sw-3,sh-3],[10,10],[sw-11,10],[10,sh-11],[sw-11,sh-11]];
      for (const [cx, cy] of corners) {
        const i = (cy * sw + cx) * 4;
        bgR += d[i]; bgG += d[i+1]; bgB += d[i+2]; n++;
      }
      bgR /= n; bgG /= n; bgB /= n;

      const distAt = (i) => {
        const dr = d[i] - bgR, dg = d[i+1] - bgG, db = d[i+2] - bgB;
        return Math.sqrt(dr*dr + dg*dg + db*db);
      };
      const satAt = (i) => Math.max(d[i], d[i+1], d[i+2]) - Math.min(d[i], d[i+1], d[i+2]);

      if (cell.mode === 'flood') {
        // Perimeter BFS flood-fill so dark navy/black details inside the HRE crest stay 100% solid
        const total = sw * sh;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let qh = 0, qt = 0;
        const push = (x, y) => {
          if (x < 0 || y < 0 || x >= sw || y >= sh) return;
          const idx = y * sw + x;
          if (visited[idx]) return;
          visited[idx] = 1;
          queue[qt++] = idx;
        };
        for (let x = 0; x < sw; x++) { push(x, 0); push(x, sh - 1); }
        for (let y = 0; y < sh; y++) { push(0, y); push(sw - 1, y); }

        while (qh < qt) {
          const idx = queue[qh++];
          const i = idx * 4;
          const dist = distAt(i);
          if (dist <= 38) {
            if (dist <= 22) {
              d[i+3] = 0;
            } else {
              d[i+3] = Math.round(((dist - 22) / 16) * 255);
            }
            if (dist <= 32) {
              const x = idx % sw, y = (idx - x) / sw;
              push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
            }
          }
        }
        // Clear dark background gaps inside letter counters of "HRE PERFORMANCE WHEELS" caption below the crest
        const capStart = Math.round(sh * 0.72);
        for (let y = capStart; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const i = (y * sw + x) * 4;
            const dist = distAt(i);
            if (dist <= 22 && satAt(i) < 16) d[i+3] = 0;
            else if (dist <= 40 && satAt(i) < 16) {
              const a = Math.round(((dist - 22) / 18) * 255);
              if (a < d[i+3]) d[i+3] = a;
            }
          }
        }
      } else {
        // Wordmarks: remove dark low-saturation bg globally (clears counters inside B/O/R/A/e/o and faint shadow on CMS)
        for (let idx = 0; idx < sw * sh; idx++) {
          const i = idx * 4;
          const dist = distAt(i);
          const sat = satAt(i);
          if (sat < 22) {
            if (dist <= 30) {
              d[i+3] = 0;
            } else if (dist <= 52) {
              d[i+3] = Math.round(((dist - 30) / 22) * 255);
            }
          }
        }
      }

      ctx.putImageData(im, 0, 0);

      // Find tight bounding box of visible logo pixels
      let minX = sw, minY = sh, maxX = -1, maxY = -1;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const a = d[(y * sw + x) * 4 + 3];
          if (a > 12) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX) throw new Error('Bos logo: ' + cell.slug);

      const pad = 4;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(sw - 1, maxX + pad);
      maxY = Math.min(sh - 1, maxY + pad);
      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;

      // Scale to 2x Retina height (120px) capped at max width 360px
      const scaleH = 120 / cropH;
      const scaleW = 360 / cropW;
      const scale = Math.min(scaleH, scaleW);
      const outW = Math.max(2, Math.round(cropW * scale));
      const outH = Math.max(2, Math.round(cropH * scale));

      const outC = document.createElement('canvas');
      outC.width = outW;
      outC.height = outH;
      const octx = outC.getContext('2d');
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(c, minX, minY, cropW, cropH, 0, 0, outW, outH);

      const blob = await new Promise(r => outC.toBlob(r, 'image/webp', 0.92));
      const buf = await blob.arrayBuffer();
      await fetch('/out/' + cell.slug + '.webp', {
        method: 'POST',
        headers: { 'X-Dim': outW + 'x' + outH },
        body: buf
      });

      if (['oz-racing', 'enkei', 'vossen', 'rotiform', 'arceo'].includes(cell.slug)) {
        const lctx = outC.getContext('2d');
        const lim = lctx.getImageData(0, 0, outW, outH);
        const ld = lim.data;
        for (let i = 0; i < ld.length; i += 4) {
          if (ld[i+3] > 0) {
            const r = ld[i], g = ld[i+1], b = ld[i+2];
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            if (sat < 35) {
              ld[i] = 255 - r;
              ld[i+1] = 255 - g;
              ld[i+2] = 255 - b;
            }
          }
        }
        lctx.putImageData(lim, 0, 0);
        const lblob = await new Promise(r => outC.toBlob(r, 'image/webp', 0.92));
        const lbuf = await lblob.arrayBuffer();
        await fetch('/out/' + cell.slug + '-light.webp', {
          method: 'POST',
          headers: { 'X-Dim': outW + 'x' + outH },
          body: lbuf
        });
      }
    }

    await fetch('/done', { method: 'POST' });
    document.title = 'DONE';
  } catch (err) {
    await fetch('/err', { method: 'POST', body: String(err && err.stack ? err.stack : err) });
  }
})();
</script></body>
"@

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
$profileDir = Join-Path $env:TEMP ("janteez-brands-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $profileDir -Force | Out-Null

$proc = Start-Process -FilePath $chrome -ArgumentList @(
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--user-data-dir=`"$profileDir`"",
  "http://127.0.0.1:$port/"
) -PassThru -WindowStyle Hidden

$done = $false
$errMsg = $null
$count = 0
$sw = [Diagnostics.Stopwatch]::StartNew()

try {
  while (-not $done -and $sw.Elapsed.TotalSeconds -lt 45) {
    $ar = $listener.BeginGetContext($null, $null)
    if (-not $ar.AsyncWaitHandle.WaitOne(1500)) {
      if ($proc.HasExited) { break }
      continue
    }
    $ctx = $listener.EndGetContext($ar)
    $req = $ctx.Request
    $res = $ctx.Response
    $p = $req.Url.LocalPath

    if ($p -eq '/') {
      $bytes = [Text.Encoding]::UTF8.GetBytes($html)
      $res.ContentType = 'text/html; charset=utf-8'
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } elseif ($p -eq '/src/grid.jpg') {
      $res.ContentType = 'image/jpeg'
      $res.ContentLength64 = $srcBytes.Length
      $res.OutputStream.Write($srcBytes, 0, $srcBytes.Length)
    } elseif ($p.StartsWith('/out/')) {
      $name = $p.Substring(5)
      $dim = $req.Headers['X-Dim']
      $ms = New-Object IO.MemoryStream
      $req.InputStream.CopyTo($ms)
      $data = $ms.ToArray()
      $ms.Dispose()
      [IO.File]::WriteAllBytes((Join-Path $OutDir $name), $data)
      Write-Output "OK: $name | $dim | $([Math]::Round($data.Length / 1024, 2)) KB"
      $count++
      $res.StatusCode = 200
    } elseif ($p -eq '/done') {
      $done = $true
      $res.StatusCode = 200
    } elseif ($p -eq '/err') {
      $sr = New-Object IO.StreamReader($req.InputStream)
      $errMsg = $sr.ReadToEnd()
      $sr.Dispose()
      $done = $true
      $res.StatusCode = 200
    } else {
      $res.StatusCode = 404
    }
    $res.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
  if ($proc -and -not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 300
  Remove-Item -Path $profileDir -Recurse -Force -ErrorAction SilentlyContinue
}

if ($errMsg) { throw "Hata: $errMsg" }
if ($count -ne 13) { throw "Beklenen 13 logo yerine $count logo uretildi." }
Write-Output "Tamamlandi: $count / 13 WebP logo olusturuldu."
