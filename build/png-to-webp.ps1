# JANTEEZ - Chrome Built-in libwebp ile Kayipsiza Yakin (q=0.92) Seffaf PNG -> WebP Donusturucu
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Pub  = Join-Path $Root 'public'

$targets = @(Get-ChildItem (Join-Path $Pub 'assets\wheels-v2') -Recurse -Filter *.png) +
           @(Get-Item (Join-Path $Pub 'assets\logo\janteez-logo-h80.png'), (Join-Path $Pub 'assets\logo\janteez-logo-disi-h80.png'))

$relList = @($targets | ForEach-Object { $_.FullName.Substring($Pub.Length + 1).Replace('\', '/') })
$listJson = ConvertTo-Json -InputObject $relList -Compress

$port = 18991
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()

$html = @"
<!doctype html><meta charset="utf-8"><script>
const files = $listJson;
(async () => {
  try {
    for (const rel of files) {
      const img = new Image();
      img.src = '/src/' + rel;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.92));
      const buf = await blob.arrayBuffer();
      await fetch('/out/' + rel.replace(/\.png$/i, '.webp'), { method: 'POST', body: buf });
    }
    await fetch('/done', { method: 'POST' });
    document.title = 'DONE';
  } catch (err) {
    await fetch('/err', { method: 'POST', body: String(err) });
  }
})();
</script>
"@

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
$profileDir = Join-Path $env:TEMP ("janteez-webp-" + [Guid]::NewGuid().ToString('N'))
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
$converted = 0
$pngBytes = 0L
$webpBytes = 0L
$errMsg = $null
$sw = [Diagnostics.Stopwatch]::StartNew()

try {
  while (-not $done -and $sw.Elapsed.TotalSeconds -lt 90) {
    $ar = $listener.BeginGetContext($null, $null)
    if (-not $ar.AsyncWaitHandle.WaitOne(2000)) {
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
    } elseif ($p.StartsWith('/src/')) {
      $rel = $p.Substring(5).Replace('/', '\')
      $full = Join-Path $Pub $rel
      $bytes = [IO.File]::ReadAllBytes($full)
      $pngBytes += $bytes.Length
      $res.ContentType = 'image/png'
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } elseif ($p.StartsWith('/out/') -and $req.HttpMethod -eq 'POST') {
      $rel = $p.Substring(5).Replace('/', '\')
      $full = Join-Path $Pub $rel
      $ms = New-Object System.IO.MemoryStream
      $req.InputStream.CopyTo($ms)
      $outBytes = $ms.ToArray()
      $ms.Dispose()
      [IO.File]::WriteAllBytes($full, $outBytes)
      $webpBytes += $outBytes.Length
      $converted++
      $res.StatusCode = 200
    } elseif ($p -eq '/err' -and $req.HttpMethod -eq 'POST') {
      $sr = New-Object System.IO.StreamReader($req.InputStream)
      $errMsg = $sr.ReadToEnd()
      $sr.Dispose()
      $done = $true
      $res.StatusCode = 200
    } elseif ($p -eq '/done') {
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
  if (-not $proc.HasExited) { try { $proc.Kill() } catch {} }
  Start-Sleep -Milliseconds 300
  Remove-Item $profileDir -Recurse -Force -ErrorAction SilentlyContinue
}

$sw.Stop()
if ($errMsg) { throw "Browser error: $errMsg" }
"Converted: $converted / $($targets.Count) in $([math]::Round($sw.Elapsed.TotalSeconds,1))s"
"Total PNG : $([math]::Round($pngBytes/1MB,2)) MB -> Total WebP: $([math]::Round($webpBytes/1MB,2)) MB (Savings: $([math]::Round((1 - $webpBytes/[Math]::Max(1,$pngBytes))*100,1))%)"
if ($converted -ne $targets.Count) { exit 1 }
