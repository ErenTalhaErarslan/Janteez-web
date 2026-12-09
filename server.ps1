$port = 8085
$prefix = "http://localhost:$port/"
$root = "C:\Users\EREN\.gemini\antigravity\scratch\janteez-web"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Server listening on $prefix"

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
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

        $path = $request.Url.LocalPath.TrimStart('/')
        $norm = $path.TrimEnd('/').ToLower()
        if ([string]::IsNullOrEmpty($norm) -or $norm -eq "anasayfa") {
            $path = "index.html"
        } elseif ($norm -eq "tum-jantlar" -or $norm -eq "urunler") {
            $path = "urunler.html"
        } elseif ($norm -eq "manifesto" -or $norm -eq "hakkimizda") {
            $path = "hakkimizda.html"
        } elseif ($norm -eq "iletisim") {
            $path = "iletisim.html"
        } elseif ($norm -eq "odeme") {
            $path = "odeme.html"
        } elseif ($norm -eq "admin") {
            $path = "admin.html"
        } elseif ($path -match '^urun/[^/]+/[^/]+/?$') {
            $path = "urun.html"
        }

        $filePath = [System.IO.Path]::Combine($root, $path.Replace('/', '\'))

        if ([System.IO.File]::Exists($filePath)) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $response.ContentType = $mime

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $bytes.Length
            try {
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            } catch {}
        } else {
            $response.StatusCode = 404
            $buffer = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.ContentLength64 = $buffer.Length
            try {
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            } catch {}
        }
        try {
            $response.Close()
        } catch {}
    } catch {}
}
