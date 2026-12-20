$port = 8085
$prefix = "http://localhost:$port/"
$root = Join-Path $PSScriptRoot "public"
$redirPath = Join-Path $PSScriptRoot "build\redirects.json"

$redirects = @{}
if (Test-Path $redirPath) {
    $rawRedir = Get-Content $redirPath -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($prop in $rawRedir.PSObject.Properties) {
        $redirects[$prop.Name.ToLowerInvariant()] = $prop.Value
    }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Server listening on $prefix"

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".xml"  = "application/xml; charset=utf-8"
    ".txt"  = "text/plain; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".otf"  = "font/otf"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp4"  = "video/mp4"
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $rawPath = $request.Url.LocalPath
        $normKey = if ($rawPath -eq "/") { "/" } else { $rawPath.TrimEnd('/').ToLowerInvariant() }

        if ($redirects.ContainsKey($normKey)) {
            $response.StatusCode = 301
            $response.RedirectLocation = $redirects[$normKey]
            $response.Close()
            continue
        }

        if ($normKey -eq "/admin") {
            $filePath = Join-Path $root "admin.html"
        } else {
            $rel = $rawPath.TrimStart('/').Replace('/', '\')
            $candidate = if ([string]::IsNullOrEmpty($rel)) { $root } else { Join-Path $root $rel }

            if ([System.IO.Directory]::Exists($candidate)) {
                if (-not $rawPath.EndsWith('/')) {
                    $response.StatusCode = 301
                    $response.RedirectLocation = "$rawPath/"
                    $response.Close()
                    continue
                }
                $filePath = Join-Path $candidate "index.html"
            } else {
                $filePath = $candidate
            }
        }

        if ([System.IO.File]::Exists($filePath)) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
            $mime = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $response.StatusCode = 200
            $response.ContentType = $mime
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $bytes.Length
            try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } catch {}
        } else {
            $response.StatusCode = 404
            $notFoundFile = Join-Path $root "404.html"
            if ([System.IO.File]::Exists($notFoundFile)) {
                $response.ContentType = "text/html; charset=utf-8"
                $bytes = [System.IO.File]::ReadAllBytes($notFoundFile)
            } else {
                $response.ContentType = "text/plain; charset=utf-8"
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            }
            $response.ContentLength64 = $bytes.Length
            try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } catch {}
        }
        try { $response.Close() } catch {}
    } catch {}
}
