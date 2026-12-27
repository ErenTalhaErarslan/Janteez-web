# JANTEEZ Statik Site Üreticisi (Windows PowerShell 5.1)
# Kullanım: powershell -NoProfile -ExecutionPolicy Bypass -File build\build.ps1
$ErrorActionPreference = 'Stop'
Remove-Item Alias:h -Force -ErrorAction SilentlyContinue
Remove-TypeData System.Array -ErrorAction SilentlyContinue

$Root = Split-Path -Parent $PSScriptRoot
$Pub  = Join-Path $Root 'public'
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$TR   = [Globalization.CultureInfo]::GetCultureInfo('tr-TR')
$Inv  = [Globalization.CultureInfo]::InvariantCulture

$Site  = 'https://www.janteez.com'
$Ver   = '20261220_49'
$Today = '2026-12-20'
$Contact = @{
  Phone = '+90 (212) 800 24 24'; PhoneHref = '+902128002424'
  Email = 'info@janteez.com'; SalesEmail = 'satis@janteez.com'
  Wa = '905300000000'
  Hours = @('Hafta İçi: 09:00 - 19:00', 'Cumartesi: 10:00 - 17:00')
  Legal = 'Janteez Otomotiv ve Dış Ticaret A.Ş.'
}
$script:Written = @()

$IcoGear  = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'/></svg>"
$IcoMenu  = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><line x1='3' y1='6' x2='21' y2='6'/><line x1='3' y1='12' x2='21' y2='12'/><line x1='3' y1='18' x2='21' y2='18'/></svg>"
$IcoCheck = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polyline points='20 6 9 17 4 12'/></svg>"
$IcoPhone = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'/></svg>"
$IcoMail  = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><rect x='2' y='4' width='20' height='16' rx='2'/><path d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/></svg>"
$IcoWa    = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'/></svg>"
$IcoCar   = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2'/><circle cx='7' cy='17' r='2'/><path d='M9 17h6'/><circle cx='17' cy='17' r='2'/></svg>"
$IcoStar  = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'/></svg>"
$IcoBolt  = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polygon points='13 2 3 14 12 14 11 22 21 10 12 10 13 2'/></svg>"

function H([string]$s) { if ($null -eq $s) { return '' }; $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;').Replace("'", '&#39;') }
function Kg([double]$n) { $n.ToString('0.0', $TR) }
function Mm([double]$n) { $s = $n.ToString('0.0', $TR); if ($n -gt 0) { "+$s mm" } elseif ($n -lt 0) { "−$($s.TrimStart('-')) mm" } else { '0 mm' } }
function Nums([string]$s) { @([regex]::Matches($s, '\d+(?:\.\d+)?') | ForEach-Object { [double]::Parse($_.Value, $Inv) }) }
function StripTags([string]$s) { ([regex]::Replace($s, '<[^>]+>', '')).Replace('&amp;', '&') }

function Save([string]$urlPath, [string]$html) {
  if ($urlPath -eq '/') { $file = Join-Path $Pub 'index.html' }
  elseif ($urlPath -match '\.(html|xml)$') { $file = Join-Path $Pub $urlPath.TrimStart('/') }
  else { $file = Join-Path (Join-Path $Pub $urlPath.Trim('/')) 'index.html' }
  $dir = Split-Path -Parent $file
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  [IO.File]::WriteAllText($file, $html, $Utf8)
  $script:Written += $urlPath
}

function Ld($obj) { "<script type='application/ld+json'>" + (ConvertTo-Json -InputObject $obj -Depth 12 -Compress) + '</script>' }

$DimCache = @{}
function Dim([string]$rel) {
  if ($DimCache.ContainsKey($rel)) { return $DimCache[$rel] }
  $b = [IO.File]::ReadAllBytes((Join-Path $Pub $rel.TrimStart('/')))
  if ($b[0] -eq 0x89 -and $b[1] -eq 0x50 -and $b[2] -eq 0x4E -and $b[3] -eq 0x47) {
    $iw = ([int]$b[16] -shl 24) -bor ([int]$b[17] -shl 16) -bor ([int]$b[18] -shl 8) -bor [int]$b[19]
    $ih = ([int]$b[20] -shl 24) -bor ([int]$b[21] -shl 16) -bor ([int]$b[22] -shl 8) -bor [int]$b[23]
  } else {
    $t = [Text.Encoding]::ASCII.GetString($b, 12, 4)
    if ($t -eq 'VP8X') { $iw = 1 + [int]$b[24] + [int]$b[25] * 256 + [int]$b[26] * 65536; $ih = 1 + [int]$b[27] + [int]$b[28] * 256 + [int]$b[29] * 65536 }
    elseif ($t -eq 'VP8 ') { $iw = ([int]$b[26] + [int]$b[27] * 256) -band 0x3FFF; $ih = ([int]$b[28] + [int]$b[29] * 256) -band 0x3FFF }
    elseif ($t -eq 'VP8L') { $v = [BitConverter]::ToUInt32($b, 21); $iw = ($v -band 0x3FFF) + 1; $ih = (($v -shr 14) -band 0x3FFF) + 1 }
    else { throw "Desteklenmeyen görsel: $rel" }
  }
  $DimCache[$rel] = @($iw, $ih)
  return $DimCache[$rel]
}

function Img([string]$src, [string]$alt, [string]$mode = 'lazy', [string]$idAttr = '') {
  $src = '/' + $src.TrimStart('/')
  $d = Dim $src
  $a = switch ($mode) { 'hero' { "fetchpriority='high'" } 'eager' { "decoding='async'" } default { "loading='lazy' decoding='async'" } }
  $idStr = if ($idAttr) { " id='$idAttr'" } else { '' }
  "<img$idStr src='$src' width='$($d[0])' height='$($d[1])' alt='$(H $alt)' $a>"
}

function SpecTable([string]$caption, [string[]]$head, $rows) {
  $th = ($head | ForEach-Object { "<th scope='col'>$_</th>" }) -join ''
  $tb = ($rows | ForEach-Object { $r = $_; '<tr>' + "<th scope='row'>$($r[0])</th>" + (($r | Select-Object -Skip 1 | ForEach-Object { "<td>$_</td>" }) -join '') + '</tr>' }) -join ''
  "<div class='spec-table-wrap'><table class='spec-table'><caption>$caption</caption><thead><tr>$th</tr></thead><tbody>$tb</tbody></table></div>"
}

function CatSeoBox([string]$title, [string]$lead, [string[]]$more) {
  $moreHtml = ($more | ForEach-Object { "<p>$(H $_)</p>" }) -join ''
  "<section class='cat-seo-panel' aria-labelledby='s-cat-text'><h2 id='s-cat-text'>$(H $title)</h2><div class='cat-seo-body'><p>$(H $lead)</p><div class='cat-seo-more' id='catSeoMore' aria-hidden='true'><div class='cat-seo-more-inner'>$moreHtml</div></div></div><button type='button' class='cat-seo-toggle' aria-expanded='false' aria-controls='catSeoMore' data-more='Daha fazlasını oku...' data-less='Daha az göster'><span>Daha fazlasını oku...</span><svg class='cat-seo-caret' viewBox='0 0 24 24' aria-hidden='true'><polyline points='6 9 12 15 18 9'/></svg></button></section>"
}

# ---------------------------------------------------------------- Veri Hazırlığı
$raw = [IO.File]::ReadAllText((Join-Path $Pub 'js\data.js'), $Utf8)
$pStart = $raw.IndexOf('const DEFAULT_WHEEL_PRODUCTS')
$aStart = $raw.IndexOf('[', $pStart)
$aEnd = $raw.IndexOf("`n];", $aStart)
$Products = ConvertFrom-Json -InputObject $raw.Substring($aStart, $aEnd - $aStart + 2)
$vStart = $raw.IndexOf('{', $raw.IndexOf('const TURKEY_VEHICLE_MAP'))
$vEnd = $raw.IndexOf("`n};", $vStart)
$VehMap = ConvertFrom-Json -InputObject $raw.Substring($vStart, $vEnd - $vStart + 2)
[IO.File]::WriteAllText((Join-Path $Pub 'js\vehicles.json'), (ConvertTo-Json -InputObject $VehMap -Depth 4 -Compress), $Utf8)
$VehBrands = @($VehMap.PSObject.Properties.Name)
$vehOpts = ($VehBrands | ForEach-Object { "<option value='$(H $_)'>$(H $_)</option>" }) -join ''

$Brands = [ordered]@{
  'BBS'       = @{ Slug = 'bbs'; Name = 'BBS' }
  'HRE'       = @{ Slug = 'hre'; Name = 'HRE' }
  'OZ RACING' = @{ Slug = 'oz-racing'; Name = 'OZ Racing' }
  'ENKEI'     = @{ Slug = 'enkei'; Name = 'Enkei' }
  'VOSSEN'    = @{ Slug = 'vossen'; Name = 'Vossen' }
  'ROTIFORM'  = @{ Slug = 'rotiform'; Name = 'Rotiform' }
  'ARCEO'     = @{ Slug = 'arceo'; Name = 'Arceo' }
  'CMS'       = @{ Slug = 'cms'; Name = 'CMS' }
}

$Techs = [ordered]@{
  forged = @{
    Slug = 'forged-jantlar'; Short = 'Forged'; Label = 'Forged (Dövme)'; Title = 'Forged Jantlar'
    Badge = 'badge-forged'; Ribbon = 'amber'; Kicker = '6061-T6 Monoblok & 2-Piece'; HomeKicker = 'Üst düzey hafiflik ve performans'
    HeroImg = 'assets/wheels-v2/bbs-fir/1.webp'; Phrase = 'dövme (forged) teknolojisiyle'
    Def = 'Yüksek basınç altında preslenen 6061-T6 alüminyum blokların CNC tezgâhlarında işlenmesiyle üretilen ultra hafif performans jantları.'
    Q = 'Forged Jantlar Ne Zaman Tercih Edilir?'
    A = 'Yüksek beygir gücü, pist kullanımı ve büyük seramik/çok pistonlu fren kaliperlerine sahip spor otomobillerde yaylanmayan kütleyi minimuma indirmek için tercih edilir.'
    Pts = @('Aynı çapta döküm ve flow forming jantlara göre en düşük birim ağırlığı sunar.', 'Yüksek malzeme yoğunluğu sayesinde ince kol kesitlerinde dahi üstün yapısal rijitlik korur.', 'Geniş iç gövde hacmi M Performance, AMG ve Porsche seramik kaliperlerle rahat çalışır.')
    SeoTitle = 'Forged Jantlar Hakkında'
    SeoLead = 'Forged (dövme) jantlar, tek parça 6061-T6 havacılık sınıfı alüminyum blokların yüksek tonajlı preslerde sıkıştırılıp CNC tezgâhlarında işlenmesiyle üretilir. Gözeneksiz metal yapısı sayesinde aynı çapta döküm ve flow forming jantlara kıyasla en düşük birim ağırlığı ve en yüksek yapısal rijitliği sunar.'
    SeoMore = @(
      'Dönen ve yaylanmayan kütlenin azalması; direksiyon tepkilerini keskinleştirir, fren mesafesini kısaltır ve süspansiyonun yol bozukluklarına daha hızlı uyum sağlamasına yardımcı olur. Bu nedenle yüksek beygir gücüne sahip spor otomobillerde, pist günlerinde ve büyük seramik fren kaliperi kullanılan performans araçlarında öncelikli tercihtir.',
      'JANTEEZ kataloğundaki BBS ve HRE forged jantlar; şasi kodunuza uygun bijon aralığı (PCD), merkez çapı (CB), ofset (ET) ve fren kaliperi boşluğu doğrulaması yapılarak sunulur. Aracınız için ideal monoblok veya 2-piece ölçüsünü belirlemek üzere fitment ekibimizle iletişime geçebilirsiniz.'
    )
  }
  flow = @{
    Slug = 'flow-forming-jantlar'; Short = 'Flow Forming'; Label = 'Flow Forming'; Title = 'Flow Forming Jantlar'
    Badge = 'badge-flow'; Ribbon = 'volt'; Kicker = 'Akış Şekillendirme Teknolojisi'; HomeKicker = 'Hafiflik ve dayanıklılık dengesi'
    HeroImg = 'assets/wheels-v2/vossen-hf5/1.webp'; Phrase = 'Flow Forming teknolojisiyle'
    Def = 'Döküm merkez gövdenin ısı ve yüksek basınç altında merdanelerle inceltilip sıkılaştırılmasıyla üretilen hafif alaşım performans jantları.'
    Q = 'Flow Forming Jantlar Ne Zaman Tercih Edilir?'
    A = 'Tam dövme (forged) bütçesine çıkmadan standart döküm jantlara kıyasla %15–25 daha hafif ve darbe dayanımı yüksek bir takım arayan sürücüler için ideal dengedir.'
    Pts = @('Akış şekillendirme işlemi çember bölgesindeki metal liflerini sıkılaştırarak çekme mukavemetini artırır.', 'HRE FlowForm, Enkei MAT, OZ HLT ve Vossen Hybrid Forged bu üretim sınıfının tescilli uygulamalarıdır.', 'Hem günlük cadde sürüşünde hem performans odaklı kademeli (staggered) kurulumlarda yüksek dayanım sunar.')
    SeoTitle = 'Flow Forming Jantlar Hakkında'
    SeoLead = 'Flow forming jantlar, döküm göbeğin yüksek ısı ve basınç altında merdanelerle gerdirilip inceltilmesiyle üretilir. Bu işlem çember bölgesindeki alüminyum liflerini sıkılaştırarak standart döküm jantlara göre hem daha hafif hem de darbelere karşı daha dirençli bir yapı kazandırır.'
    SeoMore = @(
      'Tam dövme (forged) jant bütçesine çıkmadan belirgin bir ağırlık tasarrufu ve sürüş dinamiği kazanmak isteyen sürücüler için en dengeli çözümdür. HRE FlowForm, Enkei MAT, OZ Racing HLT ve Vossen Hybrid Forged serileri bu teknolojinin önde gelen örnekleridir.',
      'Günlük cadde kullanımında konforu korurken kademeli (staggered) ön/arka kurulumlarda da yüksek yük dayanımı sağlar. JANTEEZ üzerinden aracınızın kasa koduna ve fren sistemine birebir uyumlu çap, genişlik ve ET değerleriyle güvenle sipariş verebilirsiniz.'
    )
  }
  cast = @{
    Slug = 'dokum-jantlar'; Short = 'Döküm'; Label = 'Döküm (Cast)'; Title = 'Döküm Jantlar'
    Badge = 'badge-cast'; Ribbon = ''; Kicker = 'OEM+ & Dört Mevsim Dayanım'; HomeKicker = 'Günlük sürüş ve dört mevsim konfor'
    HeroImg = 'assets/wheels-v2/rotiform-rse/1.webp'; Phrase = 'düşük basınçlı döküm teknolojisiyle'
    Def = 'Düşük basınçlı alüminyum döküm ve ısıl işlem süreçleriyle üretilen, şehir içi darbe direnci yüksek günlük sürüş ve OEM+ jantlar.'
    Q = 'Döküm Jantlar Ne Zaman Tercih Edilir?'
    A = 'Günlük binek ve SUV kullanımında fabrika konforunu bozmadan görsel karakteri yenilemek veya kışlık ikinci bir jant-lastik takımı oluşturmak için tercih edilir.'
    Pts = @('Düşük basınçlı kalıplama gözenekliliği azaltarak çukur ve bozuk zemin darbelerine karşı güvenilir gövde kalınlığı sağlar.', 'TÜV, JWL ve ECE-R124 onaylı modeller orijinal TPMS basınç sensörleri ve fabrika bijonlarıyla uyumludur.', 'Korozyon dirençli elektrostatik vernik katmanı dört mevsim şehir kullanımına uygundur.')
    SeoTitle = 'Döküm Jantlar Hakkında'
    SeoLead = 'Döküm (cast) jantlar, düşük basınçlı kalıplama ve kontrollü ısıl işlem süreçleriyle üretilerek günlük şehir içi kullanımda yüksek darbe direnci ve uzun ömürlü performans sunar. Fabrika sürüş konforunu koruyarak aracının görünümünü yenilemek veya kışlık ikinci bir takım oluşturmak isteyen kullanıcılar için idealdir.'
    SeoMore = @(
      'Düşük basınçlı döküm yöntemi metal içi gözenekliliği azaltarak çukur, kasis ve bozuk yol koşullarına karşı güvenilir bir gövde kalınlığı sağlar. Korozyona dayanıklı çok katmanlı boya ve vernik kaplaması dört mevsim kullanımda estetik görünümünü korur.',
      'OZ Racing, BBS, Rotiform, Arceo ve CMS markalarının TÜV ve JWL standartlarına uygun döküm modelleri, orijinal TPMS basınç sensörleri ve fabrika bijon ölçülerine tam uyumlu olarak JANTEEZ güvencesiyle sunulur.'
    )
  }
}

$TechOf = @{
  'bbs-fir' = 'forged'; 'bbs-lm' = 'forged'; 'hre-p101' = 'forged'
  'bbs-chr' = 'flow'; 'hre-ff01' = 'flow'; 'hre-ff10' = 'flow'; 'hre-ff11' = 'flow'; 'oz-ultraleggera' = 'flow'
  'enkei-rpf1' = 'flow'; 'enkei-ts10' = 'flow'; 'enkei-ts5' = 'flow'; 'vossen-hf5' = 'flow'; 'vossen-hf2' = 'flow'; 'vossen-hf3' = 'flow'; 'arceo-roma' = 'flow'
}
$TechNote = @{
  'bbs-lm' = 'İki parçalı (2-Piece) dövme gövde ve titanyum bağlantı cıvataları.'
  'bbs-fir' = 'Kol üzerinde CNC hafifletme ceplerine sahip tek parça (monoblok) dövme yapı.'
  'hre-p101' = '6061-T6 havacılık sınıfı alüminyumdan tek parça CNC işleme monoblok yapı.'
  'enkei-rpf1' = 'Enkei MAT (Most Advanced Technology) akış şekillendirme üretimi.'
  'enkei-ts10' = 'Enkei MAT akış şekillendirme üretimi ve Spec-E test standardı.'
  'enkei-ts5' = 'Enkei MAT akış şekillendirme üretimi ve Spec-E test standardı.'
  'oz-ultraleggera' = 'OZ Racing HLT (High Light Technology) akış şekillendirme üretimi.'
  'vossen-hf5' = 'Vossen Hybrid Forged akış şekillendirme teknolojisi.'
  'vossen-hf2' = 'Vossen Hybrid Forged akış şekillendirme teknolojisi.'
  'vossen-hf3' = 'Vossen Hybrid Forged akış şekillendirme teknolojisi.'
  'hre-ff01' = 'HRE FlowForm yüksek yoğunluklu akış şekillendirme üretimi.'
  'hre-ff10' = 'HRE FlowForm akış şekillendirme üretimi.'
  'hre-ff11' = 'HRE FlowForm akış şekillendirme üretimi.'
}

$Wheels = @(foreach ($p in $Products) {
  $bm = $Brands[$p.brand]
  $seg = ($p.url.Trim('/') -split '/')[-1]
  $modelSlug = if ($p.id -eq 'bbs-fir') { 'fi-r' } else { $seg }
  $flatSlug = "$($bm.Slug)-$modelSlug"
  $dia = @(Nums $p.specs.diameter); $wid = @(Nums $p.specs.width); $et = @(Nums $p.specs.et); $wt = @(Nums $p.specs.weight)
  $tech = if ($TechOf.ContainsKey($p.id)) { $TechOf[$p.id] } else { 'cast' }
  $techSlug = $Techs[$tech].Slug
  $dMin = [int]$dia[0]; $dMax = [int]$dia[-1]
  [pscustomobject]@{
    Id = $p.id; Slug = $modelSlug; FlatSlug = $flatSlug; TechSlug = $techSlug; PrevUrl = "/jant/$($bm.Slug)/$modelSlug"; Url = "/kategori/$techSlug/$($bm.Slug)/$modelSlug/"; OldUrl = $p.url
    BrandName = $bm.Name; BrandSlug = $bm.Slug; BrandUrl = "/marka/$($bm.Slug)-jant/"
    Model = $p.name; Full = "$($bm.Name) $($p.name)"; Category = $p.category; Tech = $tech
    Badge = $p.badge; Desc = $p.description
    PowerTitle = $p.marketPowerTitle; PowerDesc = $p.marketPowerDesc
    Material = $p.specs.material; Rating = ([double]$p.rating).ToString('0.0', $Inv)
    DiaMin = $dMin; DiaMax = $dMax; DiaText = $(if ($dMin -eq $dMax) { "$dMin inç" } else { "$dMin–$dMax inç" })
    WidMin = $wid[0]; WidMax = $wid[-1]
    WidthText = $(if ($wid[0] -eq $wid[-1]) { $wid[0].ToString('0.0', $Inv) + 'J' } else { $wid[0].ToString('0.0', $Inv) + 'J–' + $wid[-1].ToString('0.0', $Inv) + 'J' })
    EtMin = [int]$et[0]; EtMax = [int]$et[-1]; EtText = "ET$([int]$et[0])–ET$([int]$et[-1])"
    Pcd = $p.specs.pcd; Pcds = @($p.specs.pcd -split '\s*/\s*')
    Kg = $wt[0]; KgInch = [int]$wt[1]; WeightText = "$(Kg $wt[0]) kg ($([int]$wt[1])"")"
    Images = @($p.images); Origin = $p.specs.origin; Finish = $p.specs.finish
    Compat = @($p.specs.compatibility); Features = @($p.features)
  }
})
$BrandModels = @{}; foreach ($k in $Brands.Keys) { $BrandModels[$k] = @($Wheels | Where-Object { $_.BrandName -eq $Brands[$k].Name }) }

function DiaSpan($ws) { $a = ($ws | Measure-Object DiaMin -Minimum).Minimum; $b = ($ws | Measure-Object DiaMax -Maximum).Maximum; if ($a -eq $b) { "$a inç" } else { "$a–$b inç" } }
function KgSpan($ws) { $s = @($ws | Sort-Object Kg); if ($s.Count -eq 1) { return $s[0].WeightText }; "$(Kg $s[0].Kg) – $(Kg $s[-1].Kg) kg" }
function PcdSet($ws) { (@($ws | ForEach-Object { $_.Pcds }) | Sort-Object -Unique) -join ' · ' }
function TechLink([string]$k) { "<a href='/kategori/$($Techs[$k].Slug)/'>$($Techs[$k].Title)</a>" }
function ColorSwatch([string]$name) {
  $n = $name.ToLowerInvariant()
  if ($n -match 'red lettering') { return 'linear-gradient(135deg,#1C1D21 62%,#C81E1E 62%)' }
  if ($n -match 'race gold') { return 'linear-gradient(135deg,#D4B254 0%,#B48E38 55%,#8E6D24 100%)' }
  if ($n -match 'gold') { return 'linear-gradient(135deg,#D6B86C 0%,#B59348 55%,#8C6F2E 100%)' }
  if ($n -match 'copper') { return 'linear-gradient(135deg,#C4825A 0%,#9A5A35 58%,#6E3D22 100%)' }
  if ($n -match 'satin bronze') { return 'linear-gradient(135deg,#A4896B 0%,#7F6649 58%,#594530 100%)' }
  if ($n -match 'bronze') { return 'linear-gradient(135deg,#9E805E 0%,#755B3E 58%,#4F3C28 100%)' }
  if ($n -match 'diamond cut') { return 'linear-gradient(135deg,#4B5563 50%,#D1D5DB 50%)' }
  if ($n -match 'machined|diamond.*black|black.*diamond') { return 'linear-gradient(135deg,#1D1F24 49%,#C6CCD2 51%)' }
  if ($n -match 'liquid black|gloss black') { return 'linear-gradient(135deg,#2E3138 0%,#0E1014 60%,#050608 100%)' }
  if ($n -match 'tarmac|matt.*black|matte.*black|satin.*black|tinted.*black') { return 'linear-gradient(135deg,#33363D 0%,#1E2025 100%)' }
  if ($n -match 'brushed dark') { return 'linear-gradient(135deg,#8E959E 0%,#5E646D 55%,#444950 100%)' }
  if ($n -match 'charcoal|grigio corsa|titan|gunmetal|anthracite|graphite|stone dark|himalaya|vulcano|storm|matte grey') { return 'linear-gradient(135deg,#858B94 0%,#5A6068 60%,#3F444B 100%)' }
  if ($n -match 'brushed clear') { return 'linear-gradient(135deg,#E7EBEE 0%,#C2C8D0 55%,#9DA5AF 100%)' }
  if ($n -match 'brushed') { return 'linear-gradient(135deg,#A8AEB6 0%,#787E87 55%,#565B63 100%)' }
  if ($n -match 'liquid metal|platinum') { return 'linear-gradient(135deg,#E2E6EA 0%,#BFC5CC 55%,#969DA6 100%)' }
  if ($n -match 'fog') { return 'linear-gradient(135deg,#B8BDC4 0%,#8B929B 55%,#6E757E 100%)' }
  if ($n -match 'silver') { return 'linear-gradient(135deg,#EEF1F4 0%,#CBD1D8 58%,#A6AEB8 100%)' }
  return 'linear-gradient(135deg,#9AA1AA 0%,#6B727B 100%)'
}
function FinishTone([string]$name) {
  $n = $name.ToLowerInvariant()
  if ($n -match 'black|tarmac|red lettering|anthracite|graphite|stone dark') { return 'dark' }
  if ($n -match 'silver|platinum|liquid metal|fog') { return 'light' }
  return 'mid'
}
$DefaultFinishMap = @{
  'bbs-fir' = 'Platinum Silver'; 'bbs-lm' = 'Diamond Black'; 'rotiform-rse' = 'Matte Anthracite'
  'bbs-xr' = 'Gloss Black'; 'oz-superturismo-gt' = 'Matt Black Red Lettering'
  'hre-p101' = 'Brushed Clear'; 'hre-ff01' = 'Liquid Metal'; 'hre-ff10' = 'Tarmac'; 'hre-ff11' = 'Tarmac'
  'vossen-hf5' = 'Satin Black'
  'cms-c23' = 'Gloss Black Machined'; 'cms-c27' = 'Diamond Black'
  'enkei-ts5' = 'Gloss Black'
}
$PhotoToneMap = @{
  'bbs-fir' = 'mid'; 'bbs-chr' = 'light'; 'bbs-lm' = 'mid'; 'bbs-sr' = 'mid'; 'bbs-xr' = 'dark'
  'hre-p101' = 'mid'; 'hre-ff01' = 'mid'; 'hre-ff10' = 'dark'; 'hre-ff11' = 'dark'
  'oz-ultraleggera' = 'mid'; 'oz-superturismo-gt' = 'dark'; 'oz-superturismo-lm' = 'light'
  'enkei-rpf1' = 'light'; 'enkei-ts10' = 'mid'; 'enkei-ts5' = 'dark'
  'vossen-hf5' = 'dark'; 'vossen-hf2' = 'mid'; 'vossen-hf3' = 'mid'
  'rotiform-rse' = 'dark'
  'arceo-roma' = 'mid'; 'arceo-valencia' = 'light'; 'arceo-monaco' = 'mid'; 'arceo-marsillie' = 'mid'
  'cms-c22' = 'mid'; 'cms-c23' = 'dark'; 'cms-c25' = 'mid'; 'cms-c27' = 'dark'; 'cms-c32' = 'mid'
}

function WheelCard($w, [string]$mode = 'lazy') {
  $t = $Techs[$w.Tech]
  "<li data-brand='$($w.BrandSlug)' data-tech='$($w.Tech)' data-dmin='$($w.DiaMin)' data-dmax='$($w.DiaMax)' data-kg='$($w.Kg.ToString('0.0', $Inv))'><article class='wheel-card'><span class='wheel-card-badge $($t.Badge)'>$($t.Short)</span><a href='$($w.Url)' class='wheel-card-img'>" + (Img $w.Images[0] "$($w.Full) jant" $mode) + "</a><h3><a href='$($w.Url)'>$(H $w.Full)</a></h3><p class='wheel-card-specs'>$($w.DiaText) · $($w.Pcd) · $(Kg $w.Kg) kg</p><div class='wheel-card-actions'><a href='$($w.Url)' class='btn-card-details'>İncele</a><a href='$($w.Url)#talep' class='btn-card-quote'>Teklif Al</a></div></article></li>"
}
function WheelGrid($ws, [int]$eager = 0) { $i = 0; "<ul class='wheel-grid'>" + ((@($ws) | ForEach-Object { $i++; WheelCard $_ $(if ($i -le $eager) { 'eager' } else { 'lazy' }) }) -join '') + '</ul>' }

function Crumbs($items) {
  $n = @($items).Count; $i = 0
  "<nav class='crumbs' aria-label='Sayfa yolu'><ol>" + ((@($items) | ForEach-Object { $i++; if ($i -eq $n) { "<li aria-current='page'>$(H $_[0])</li>" } else { "<li><a href='$($_[1])'>$(H $_[0])</a></li>" } }) -join '') + '</ol></nav>'
}
function CrumbLd($items) {
  $i = 0
  $els = @(foreach ($it in $items) { $i++; [ordered]@{ '@type' = 'ListItem'; position = $i; name = $it[0]; item = "$Site$($it[1])" } })
  [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'BreadcrumbList'; itemListElement = $els }
}
function CollectionLd([string]$path, [string]$name, [string]$desc, $entries) {
  $i = 0
  $els = @(foreach ($e in $entries) { $i++; [ordered]@{ '@type' = 'ListItem'; position = $i; url = "$Site$($e[0])"; name = $e[1] } })
  [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'CollectionPage'; '@id' = "$Site$path#page"; url = "$Site$path"; name = $name; description = $desc; inLanguage = 'tr-TR'
    isPartOf = @{ '@id' = "$Site/#website" }; mainEntity = [ordered]@{ '@type' = 'ItemList'; name = $name; numberOfItems = $els.Count; itemListElement = $els } }
}

$OrgLd = [ordered]@{
  '@context' = 'https://schema.org'; '@type' = 'Organization'; '@id' = "$Site/#organization"
  name = 'JANTEEZ'; alternateName = 'JANTEEZ Wheels'; legalName = $Contact.Legal; url = "$Site/"
  logo = [ordered]@{ '@type' = 'ImageObject'; url = "$Site/assets/logo/icon-192.png"; width = 192; height = 192 }
  email = $Contact.Email; telephone = $Contact.Phone
  contactPoint = @([ordered]@{ '@type' = 'ContactPoint'; contactType = 'customer service'; telephone = $Contact.Phone; email = $Contact.Email; availableLanguage = 'Turkish' })
}
$OrgRef = @{ '@id' = "$Site/#organization" }

# ---------------------------------------------------------------- Header & Footer
$NavItems = @(
  @('/kategori/', 'Kategoriler'),
  @('/marka/', 'Markalar'),
  @('/rehber/', 'Rehber'),
  @('/hakkimizda/', 'Hakkımızda'),
  @('/iletisim/', 'İletişim')
)

$IcoCaret = "<svg class='nav-dd-caret' viewBox='0 0 24 24' aria-hidden='true'><polyline points='6 9 12 15 18 9'/></svg>"
function Header([string]$cur) {
  $links = foreach ($n in $NavItems) {
    $ac = if ($cur -eq $n[0]) { " aria-current='page'" } elseif ($cur -and $cur.StartsWith($n[0])) { " aria-current='true'" } else { '' }
    if ($n[0] -eq '/kategori/') {
      $sub = ($Techs.Keys | ForEach-Object {
        $t = $Techs[$_]; $u = "/kategori/$($t.Slug)/"
        $sc = if ($cur -eq $u) { " aria-current='page'" } else { '' }
        "<li><a href='$u'$sc>$($t.Title)</a></li>"
      }) -join ''
      "<div class='nav-dd'><a href='$($n[0])' class='site-nav-link nav-dd-trigger'$ac aria-haspopup='true' aria-expanded='false'>$($n[1])$IcoCaret</a><ul class='nav-dd-menu' aria-label='Jant kategorileri'>$sub</ul></div>"
    } elseif ($n[0] -eq '/marka/') {
      $lightLogos = @('oz-racing', 'enkei', 'vossen', 'rotiform', 'arceo')
      $sub = ($Brands.Keys | ForEach-Object {
        $b = $Brands[$_]; $u = "/marka/$($b.Slug)-jant/"
        $sc = if ($cur -eq $u) { " aria-current='page'" } else { '' }
        $lf = if ($lightLogos -contains $b.Slug) { "assets/brands/$($b.Slug)-light.webp" } else { "assets/brands/$($b.Slug).webp" }
        "<li><a href='$u'$sc aria-label='$($b.Name) Jantlar'>" + (Img $lf $b.Name 'lazy') + "</a></li>"
      }) -join ''
      "<div class='nav-dd'><a href='$($n[0])' class='site-nav-link nav-dd-trigger'$ac aria-haspopup='true' aria-expanded='false'>$($n[1])$IcoCaret</a><ul class='nav-dd-menu nav-dd-grid nav-dd-brands' aria-label='Jant markaları'>$sub</ul></div>"
    } else {
      "<a href='$($n[0])' class='site-nav-link'$ac>$($n[1])</a>"
    }
  }
  "<header class='main-header'><div class='container header-container'><a href='/' class='brand-logo-area'><img src='/assets/logo/janteez-logo-h80.webp' width='290' height='80' alt='JANTEEZ' class='site-logo'></a><nav class='site-nav' id='siteNav' aria-label='Ana menü'>$($links -join '')</nav><div class='header-actions'><a href='/iletisim/' class='btn-header-cta'>$IcoGear <span>Fitment Danışmanı</span></a><button type='button' class='mobile-menu-btn' id='mobileMenuBtn' aria-label='Menüyü aç' aria-expanded='false'>$IcoMenu</button></div></div></header>"
}

$fTech = ($Techs.Keys | ForEach-Object { "<li><a href='/kategori/$($Techs[$_].Slug)/'>$($Techs[$_].Title)</a></li>" }) -join ''
$fBrand = ($Brands.Keys | ForEach-Object { "<li><a href='/marka/$($Brands[$_].Slug)-jant/'>$($Brands[$_].Name)</a></li>" }) -join ''
$Footer = @"
<footer class='template-footer'><div class='container'><div class='footer-top-grid'>
<div><img src='/assets/logo/janteez-logo-disi-h80.webp' width='290' height='80' alt='JANTEEZ' class='footer-logo' loading='lazy' decoding='async'><p style='line-height:1.65;margin-bottom:14px'>Performans ve OEM+ jant markaları, şasi koduna göre doğrulanmış bijon/ofset uyumu ve Türkiye geneli sigortalı sevkiyat.</p><p>$IcoPhone <a href='tel:$($Contact.PhoneHref)'>$($Contact.Phone)</a><br>$IcoMail <a href='mailto:$($Contact.Email)'>$($Contact.Email)</a></p></div>
<div><h2 class='footer-heading'>Jant Kategorileri</h2><ul class='footer-link-list'>$fTech<li><a href='/rehber/forged-flow-forming-dokum-jant-farki/'>Üretim Teknolojileri Farkı</a></li></ul></div>
<div><h2 class='footer-heading'>Markalar</h2><ul class='footer-link-list'>$fBrand</ul></div>
<div><h2 class='footer-heading'>Kurumsal &amp; İletişim</h2><ul class='footer-link-list'><li><a href='/hakkimizda/'>Hakkımızda</a></li><li><a href='/rehber/'>Teknik Fitment Rehberi</a></li><li><a href='/iletisim/'>Fitment &amp; Fiyat Teklif Formu</a></li></ul><dl class='footer-contact-dl'><dt>Çalışma Saatleri</dt><dd>$($Contact.Hours -join '<br>')</dd></dl></div>
</div><div class='footer-bottom-bar'><p>&copy; 2026 JANTEEZ Wheels. Tüm hakları saklıdır. janteez.com</p><p>$($Contact.Legal)</p></div></div></footer>
"@

function Layout {
  param([string]$Path, [string]$Title, [string]$Desc, [string[]]$Css = @(), [string]$Body, [object[]]$LdList = @(),
        [string[]]$Js = @(), [string]$Preload = '', [string]$OgImage = '/assets/wheels-v2/bbs-chr/1.webp', [string]$Nav = '',
        [string]$MainClass = '', [switch]$NoIndex)
  $canon = "$Site$Path"
  $links = ((@('base') + $Css) | ForEach-Object { "<link rel='stylesheet' href='/css/$_.css?v=$Ver'>" }) -join ''
  $pre = if ($Preload) { "<link rel='preload' as='image' href='$Preload' fetchpriority='high'>" } else { '' }
  $ldh = ($LdList | ForEach-Object { Ld $_ }) -join ''
  $jsAll = @('nav') + $Js
  $jsTags = ($jsAll | ForEach-Object { "<script type='module' src='/js/$_.js?v=$Ver'></script>" }) -join ''
  $meta = if ($NoIndex) { "<meta name='robots' content='noindex'>" } else { "<link rel='canonical' href='$canon'>" }
  $mc = if ($MainClass) { " class='$MainClass'" } else { '' }
@"
<!doctype html>
<html lang='tr'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1'>
<title>$(H $Title)</title>
<meta name='description' content='$(H $Desc)'>
$meta
<meta property='og:type' content='website'><meta property='og:locale' content='tr_TR'><meta property='og:site_name' content='JANTEEZ'>
<meta property='og:title' content='$(H $Title)'><meta property='og:description' content='$(H $Desc)'><meta property='og:url' content='$canon'><meta property='og:image' content='$Site$OgImage'>
<meta name='theme-color' content='#0B0F15'>
<link rel='icon' href='/assets/logo/icon-32.png' sizes='32x32' type='image/png'><link rel='apple-touch-icon' href='/assets/logo/icon-192.png'>
$pre$links
$ldh
</head>
<body>
$(Header $Nav)
<main id='icerik'$mc>
$Body
</main>
$Footer
$jsTags
</body>
</html>
"@
}

function Field([string]$label, [string]$control) { "<label class='j-field'><span>$label</span>$control</label>" }
function CleanForm([string]$waIntro, [string]$inner, [string]$btnLabel) {
  "<form class='j-form' data-wa='$(H $waIntro)' novalidate>$inner<p class='j-form-err' aria-live='polite'></p><button class='btn-volt' type='submit'>$IcoWa $btnLabel</button></form>"
}
$TelInput = "<input name='tel' type='tel' data-l='Telefon' required autocomplete='tel' inputmode='numeric' maxlength='11' placeholder='05XXXXXXXXX' pattern='[0-9]{10,11}' title='Sadece rakam giriniz (en fazla 11 hane)'>"

function CatalogSidebar($items, [string]$currentUrl, [string]$heading = 'Filtrele', $secondaryItems = $null, [string]$secondaryHeading = '') {
  $p = ($items | ForEach-Object {
    $ac = if ($_[0] -eq $currentUrl) { " aria-current='page'" } else { '' }
    $df = if ($_.Count -ge 3 -and $_[2]) { " data-filter-brand='$($_[2])'" } else { '' }
    "<a href='$($_[0])' class='filter-pill'$ac$df>$($_[1])</a>"
  }) -join ''
  $sec = ''
  $resetBtn = ''
  if ($secondaryItems) {
    $sp = ($secondaryItems | ForEach-Object {
      $ac = if ($_[0] -eq $currentUrl) { " aria-current='page'" } else { '' }
      $df = if ($_.Count -ge 3 -and $_[2]) { " data-filter-tech='$($_[2])'" } else { '' }
      "<a href='$($_[0])' class='filter-pill'$ac$df>$($_[1])</a>"
    }) -join ''
    $sec = "<div class='sidebar-heading sidebar-heading-sub'>$secondaryHeading</div><div class='filter-pills'>$sp</div>"
    $resetBtn = "<a href='/kategori/tum-jantlar/' class='sidebar-reset' id='sidebarReset'>Filtreleri Temizle</a>"
  }
  "<aside class='catalog-sidebar' aria-label='$heading'><div class='sidebar-heading'>$heading</div><div class='filter-pills'>$p</div>$sec<a href='/iletisim/' class='btn-volt sidebar-cta'>$IcoGear Araca Göre Uyum Sor</a>$resetBtn</aside>"
}
$StylePills = @(
  @('/kategori/forged-jantlar/', 'Forged Jantlar', 'forged'),
  @('/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar', 'flow'),
  @('/kategori/dokum-jantlar/', 'Döküm Jantlar', 'cast')
)
$TechPills = @(
  @('/kategori/tum-jantlar/', 'Tüm Jantlar'),
  @('/kategori/forged-jantlar/', 'Forged Jantlar'),
  @('/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar'),
  @('/kategori/dokum-jantlar/', 'Döküm Jantlar'),
  @('/marka/', 'Tüm Markalar')
)
$BrandPills = @(, @('/kategori/tum-jantlar/', 'Tüm Jantlar', 'all')) + @($Brands.Keys | ForEach-Object { , @("/marka/$($Brands[$_].Slug)-jant/", "$($Brands[$_].Name) Jantlar", $Brands[$_].Slug) })

# ---------------------------------------------------------------- 1) 27 ÜRÜN DETAY SAYFASI (/kategori/{kategori}/{marka}/{model}/) - Nike ACG Diyagonal Vitrin
foreach ($w in $Wheels) {
  $t = $Techs[$w.Tech]
  $kind = switch ($w.Category) { 'performans' { 'performans jantıdır' } 'premium' { 'premium alaşım janttır' } default { 'OEM+ binek ve SUV jantıdır' } }
  $summary = "$($w.Desc) $($t.Phrase.Substring(0,1).ToUpper($TR) + $t.Phrase.Substring(1)) üretilen model; $($w.DiaText) çap, $($w.WidthText) genişlik, $($w.Pcd) bijon ve $($w.EtText) ofset aralığında $(Kg $w.Kg) kg ($($w.KgInch) inç) birim ağırlığa sahip $kind"
  $powerText = if ($w.PowerDesc) { $w.PowerDesc } elseif ($TechNote.ContainsKey($w.Id)) { $TechNote[$w.Id] } else { "$($t.Label) gövde mimarisi ve $($w.Origin) üretim standardı." }

  $imgFront = $w.Images[0]
  $imgAngle = if ($w.Images.Count -gt 1) { $w.Images[1] } else { $w.Images[0] }

  $etInfo = "$($w.EtText) aralığı; " + $(if ($w.EtMax -gt $w.EtMin) { "düşük ET seçimiyle çamurluk hizasını $($w.EtMax - $w.EtMin) mm'ye kadar dışa taşıyarak kademeli (staggered) kurulumu destekler." } else { 'fabrika çamurluk hizasıyla tam uyumludur.' })
  $calInfo = 'Sipariş öncesinde kasa kodu ve fren paketi (M Performance, AMG, Brembo vb.) üzerinden kaliper-kol boşluğu doğrulanır.'
  if (@($w.Features | Where-Object { $_ -match '(?i)kaliper' }).Count) { $calInfo = 'İç çember ve kol kesiti büyük performans kaliperleri için genişletilmiş boşluk sunar. ' + $calInfo }

  $featHtml = "<ul class='acg-feat-list'>" + (($w.Features | ForEach-Object { "<li>$(H $_)</li>" }) -join '') + '</ul>'
  $compatHtml = "<ul class='acg-compat-list'>" + (($w.Compat | ForEach-Object { "<li>$(H $_)</li>" }) -join '') + '</ul>'

  $colors = @($w.Finish -split '\s*/\s*' | Where-Object { $_ })
  $wTone = if ($PhotoToneMap.ContainsKey($w.Id)) { $PhotoToneMap[$w.Id] } else { 'mid' }
  $defaultIdx = 0
  if ($DefaultFinishMap.ContainsKey($w.Id)) {
    for ($idx = 0; $idx -lt $colors.Count; $idx++) {
      if ($colors[$idx] -eq $DefaultFinishMap[$w.Id]) { $defaultIdx = $idx; break }
    }
  }
  $defaultColor = $colors[$defaultIdx]
  $ci = 0
  $heroColorBtns = ($colors | ForEach-Object {
    $ac = if ($ci -eq $defaultIdx) { ' active' } else { '' }
    $ci++
    "<button type='button' class='acg-color-swatch$ac' data-color='$(H $_)' title='$(H $_)' aria-label='$(H $_)' style='background:$(ColorSwatch $_)'></button>"
  }) -join ''
  $si = 0
  $heroSizeBtns = ($w.DiaMin..$w.DiaMax | ForEach-Object {
    $ac = if ($si -eq 0) { ' active' } else { '' }
    $si++
    "<button type='button' class='acg-size-chip$ac' data-size='$_ inç'>$_&quot;</button>"
  }) -join ''

  $kvRows = @(
    @('Marka', "<a href='$($w.BrandUrl)'>$($w.BrandName)</a>"),
    @('Kategori', (TechLink $w.Tech)),
    @('Çap', $w.DiaText),
    @('Genişlik', $w.WidthText),
    @('Bijon (PCD)', $w.Pcd),
    @('Ofset (ET)', $w.EtText),
    @('Üretim', (H $w.Material)),
    @('Ağırlık', $w.WeightText),
    @('Renk Seçenekleri', (H $w.Finish)),
    @('Menşei', (H $w.Origin))
  )
  $kvTable = "<table class='acg-spec-table'><caption>$(H $w.Full) Teknik Verileri</caption><tbody>" + (($kvRows | ForEach-Object { "<tr><th scope='row'>$($_[0])</th><td>$($_[1])</td></tr>" }) -join '') + '</tbody></table>'

  $fitNotes = "<dl class='acg-mini-dl'>" +
    "<div><dt>Ofset &amp; Hiza</dt><dd>$etInfo <a href='/rehber/et-degeri-nedir/'>ET Rehberi →</a></dd></div>" +
    "<div><dt>Fren Kaliperi</dt><dd>$calInfo</dd></div></dl>"

  $capOpts = ($w.DiaMin..$w.DiaMax | ForEach-Object { "<option>$_ inç</option>" }) -join ''
  $renkOpts = ($colors | ForEach-Object { "<option value='$(H $_)'>$(H $_)</option>" }) -join ''
  $form = CleanForm "JANTEEZ Fitment & Fiyat Talebi - $($w.Full)" (
    (Field 'Araç Markası' "<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Araç Markası Seçin</option>$vehOpts<option value='Diğer'>Diğer</option></select>") +
    (Field 'Araç Modeli / Kasa' "<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>") +
    (Field 'Tercih Edilen Çap' "<select name='cap' data-l='Çap' required><option value=''>Çap Seçin</option>$capOpts</select>") +
    (Field 'Tercih Edilen Renk' "<select name='renk' data-l='Renk' required><option value=''>Renk Seçin</option>$renkOpts</select>") +
    (Field 'Fren Paketi / Not (Opsiyonel)' "<input name='not' data-l='Not' autocomplete='off' placeholder='Örn: M Sport kaliper, staggered'>") +
    (Field 'Telefon Numaranız' $TelInput)
  ) 'Teklif Al →'

  $sibs = @($Wheels | Where-Object { $_.BrandName -eq $w.BrandName -and $_.Id -ne $w.Id })
  if ($sibs.Count -lt 4) {
    $sibIds = @($sibs | ForEach-Object { $_.Id }) + @($w.Id)
    $extra = @($Wheels | Where-Object { $_.Tech -eq $w.Tech -and ($sibIds -notcontains $_.Id) } | Select-Object -First (4 - $sibs.Count))
    $sibs = @($sibs + $extra)
  } else {
    $sibs = @($sibs | Select-Object -First 4)
  }

  $crumb = @(@('Ana Sayfa', '/'), @('Kategoriler', '/kategori/'), @($t.Title, "/kategori/$($t.Slug)/"), @($w.BrandName, $w.BrandUrl), @($w.Full, $w.Url))
  $body = "<article>" +
    "<section class='acg-hero' aria-label='$(H $w.Full) vitrin sahnesi'><div class='container'>$(Crumbs $crumb)" +
      "<div class='acg-stage' id='acgStage'>" +
        "<figure class='acg-wheel-fig acg-wheel-primary'>" + (Img $imgAngle "$($w.Full) 3/4 perspektif görünüm" 'hero') + "</figure>" +
        "<figure class='acg-wheel-fig acg-wheel-secondary'>" + (Img $imgFront "$($w.Full) ön profil görünüm" 'hero') + "</figure>" +
        "<div class='acg-headline-col'>" +
          "<a href='$($w.BrandUrl)' class='acg-brand'>$($w.BrandName)</a>" +
          "<h1 class='acg-h1'>$(H $w.Model)<span>$($t.Title)</span></h1>" +
          "<p class='acg-whisper'>$(H $w.Desc)</p>" +
          "<div class='acg-quick-specs'>$($w.DiaText) <span>/</span> $($w.Pcd) <span>/</span> $(Kg $w.Kg) kg</div>" +
          "<div class='acg-config' id='acgConfig' data-base-color='$(H $defaultColor)' data-photo-tone='$wTone'>" +
            "<div class='acg-cfg-group'><span class='acg-cfg-label'>Renk Seçenekleri: <strong id='acgColorLabel'>$(H $defaultColor)</strong></span><div class='acg-cfg-pills'>$heroColorBtns</div></div>" +
            "<div class='acg-cfg-group'><span class='acg-cfg-label'>Boyutlar (İnç):</span><div class='acg-cfg-pills'>$heroSizeBtns</div></div>" +
          '</div>' +
          "<a href='#talep' class='btn-volt'>Teklif Al →</a>" +
        '</div>' +
      '</div>' +
      "<p class='acg-sub-caption'>$(H $w.PowerTitle) · $(H $w.Origin)</p>" +
    '</div></section>' +

    "<div class='acg-deck-band'><div class='container'>" +
      "<section class='acg-fit-strip' id='pdFitBox' data-pcd='$(H $w.Pcd)' data-et='$(H $w.EtText)' aria-labelledby='s-fit'>" +
        "<div class='acg-fit-strip-main'>" +
          "<div class='acg-fit-strip-head'><h2 class='acg-card-h2' id='s-fit'>Aracına Uygun mu?</h2><p class='acg-fit-spec'>$($w.Pcd) · $($w.EtText)</p></div>" +
          "<div class='acg-fit-controls'><select id='pdMake' aria-label='Araç markası'><option value=''>Araç Markası Seçin</option></select><select id='pdModel' aria-label='Model ve kasa' disabled><option value=''>Önce Marka Seçin</option></select></div>" +
        '</div>' +
        "<div class='acg-fit-res' id='pdFitRes' aria-live='polite'></div>" +
        "<div class='acg-fit-strip-compat'><span class='acg-compat-label'>Popüler Uyumlu Platformlar:</span>$compatHtml</div>" +
      '</section>' +

      "<div class='acg-deck'>" +
      "<figure class='acg-float-detail'>" + (Img $imgFront "$($w.Full) kol ve göbek geometrisi") + "</figure>" +

      "<section class='acg-card' aria-labelledby='s-spec'><div><span class='acg-card-sub'>Ölçü Mimarisi</span><h2 class='acg-card-h2' id='s-spec'>Teknik Özellikler</h2>$kvTable$fitNotes</div><div class='acg-card-foot-wheel'><span>$($w.WidthText)<br>$($w.EtText)</span>" + (Img $imgAngle "$($w.Full) yan açı") + "</div></section>" +

      "<section class='acg-card acg-quote-card' id='talep' aria-labelledby='s-talep'><div><span class='acg-card-sub'>Araca Özel Kurulum</span><h2 class='acg-card-h2' id='s-talep'>Fitment &amp; Teklif</h2><p>Kasa kodunuza ve kaliper boşluğunuza göre doğrulanmış takım teklifi alın.</p>" +
        "<ul class='acg-trust-micro'><li>$IcoCheck <span>Şasi ve fren kaliperi uyum kontrolü</span></li><li>$IcoCheck <span>Türkiye geneli sigortalı kutu sevkiyat</span></li></ul></div>" +
        "$form" +
      '</section>' +

      "<section class='acg-card acg-eng-card' aria-labelledby='s-eng'><div><span class='acg-card-sub'>Mühendislik &amp; Yapı</span><h2 class='acg-card-h2' id='s-eng'>$(H $w.PowerTitle)</h2><p>$(H $powerText)</p>$featHtml</div></section>" +
    '</div></div></div>' +

    "<section class='acg-related' aria-labelledby='s-rel'><div class='container'><div class='section-header-centered'><h2 class='section-heading-title' id='s-rel'>Benzer Jantlar</h2><p class='section-heading-subtitle'>Aynı üretim ve performans sınıfındaki diğer jantlar.</p></div>$(WheelGrid $sibs)</div></section>" +
    '</article>'

  $props = @(
    [ordered]@{ '@type' = 'PropertyValue'; name = 'Jant Çapı'; value = $w.DiaText },
    [ordered]@{ '@type' = 'PropertyValue'; name = 'Jant Genişliği'; value = $w.WidthText },
    [ordered]@{ '@type' = 'PropertyValue'; name = 'Bijon Aralığı (PCD)'; value = $w.Pcd },
    [ordered]@{ '@type' = 'PropertyValue'; name = 'Ofset (ET)'; value = $w.EtText },
    [ordered]@{ '@type' = 'PropertyValue'; name = 'Üretim Teknolojisi'; value = $t.Label }
  )
  $prodLd = [ordered]@{
    '@context' = 'https://schema.org'; '@type' = 'Product'; '@id' = "$Site$($w.Url)#product"
    name = $w.Full; sku = $w.Id; url = "$Site$($w.Url)"; category = 'Otomobil Jantı'
    image = @($w.Images | ForEach-Object { "$Site/$($_.TrimStart('/'))" })
    description = $summary
    brand = [ordered]@{ '@type' = 'Brand'; name = $w.BrandName }
    material = $t.Label
    weight = [ordered]@{ '@type' = 'QuantitativeValue'; value = $w.Kg; unitCode = 'KGM'; description = "$($w.KgInch) inç ölçüde" }
    additionalProperty = $props
  }
  $desc = "$($w.Full) jant özellikleri: $($w.DiaText), $($w.WidthText), $($w.Pcd), $($w.EtText), $(Kg $w.Kg) kg. $($t.Short) üretim, araç uyumluluk kontrolü ve teklif formu."
  Save $w.Url (Layout -Path $w.Url -Title "$($w.Full) Jant Özellikleri | JANTEEZ" -Desc $desc -Css @('product', 'form') -Body $body -LdList @($prodLd, (CrumbLd $crumb)) -Js @('product', 'form') -Preload ('/' + $imgAngle.TrimStart('/')) -OgImage ('/' + $imgFront.TrimStart('/')) -Nav "/kategori/$($t.Slug)/")
}

# ---------------------------------------------------------------- 2) 3 KATEGORİ SAYFASI + KATEGORİ DİZİNİ (/kategori/*)
$catSummaryRows = @()
$catHubCards = @()
foreach ($k in $Techs.Keys) {
  $t = $Techs[$k]; $ws = @($Wheels | Where-Object { $_.Tech -eq $k } | Sort-Object Kg); $path = "/kategori/$($t.Slug)/"
  $crumb = @(@('Ana Sayfa', '/'), @('Kategoriler', '/kategori/'), @($t.Title, $path))
  $brandNames = (@($ws | Select-Object -ExpandProperty BrandName -Unique)) -join ' · '
  $brandLinks = (@($ws | Select-Object -ExpandProperty BrandName -Unique) | ForEach-Object { $bn = $_; $bw = $ws | Where-Object BrandName -eq $bn | Select-Object -First 1; "<a href='$($bw.BrandUrl)'>$bn</a>" }) -join ' · '
  $rows = @($ws | Sort-Object KgInch, Kg | ForEach-Object { , @("<a href='$($_.Url)'>$(H $_.Full)</a>", $_.DiaText, $_.WidthText, $_.Pcd, $_.EtText, $_.WeightText) })

  $body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>$($t.Title)</h1><p>$($t.Def)</p>" +
    "<dl class='hero-metrics'><div><dt>Model Sayısı</dt><dd>$($ws.Count) Model</dd></div><div><dt>Çap Aralığı</dt><dd>$(DiaSpan $ws)</dd></div><div><dt>Birim Ağırlık</dt><dd>$(KgSpan $ws)</dd></div><div><dt>Markalar</dt><dd>$brandLinks</dd></div></dl></div></section>" +
    "<div class='container catalog-layout'>$(CatalogSidebar $TechPills $path 'Kategoriler')<div class='catalog-content'>" +
    "<section class='section-block' aria-labelledby='s-grid'><h2 class='section-heading-title' id='s-grid' style='font-size:1.35rem;margin-bottom:18px'>Tüm $($t.Title)</h2>$(WheelGrid $ws 4)</section>" +
    "<section class='info-panel' aria-labelledby='s-why'><h2 id='s-why'>$($t.Q)</h2><p>$($t.A)</p><ul>" + (($t.Pts | ForEach-Object { "<li>$(H $_.Trim())</li>" }) -join '') + '</ul></section>' +
    "<section class='section-block' style='padding-top:8px' aria-labelledby='s-cmp'><h2 class='section-heading-title' id='s-cmp' style='font-size:1.35rem;margin-bottom:16px'>$($t.Title) Ölçü &amp; Ağırlık Tablosu</h2>" + (SpecTable "$($t.Title) Karşılaştırması" @('Model', 'Çap', 'Genişlik', 'Bijon (PCD)', 'Ofset (ET)', 'Ağırlık') $rows) +
    (CatSeoBox $t.SeoTitle $t.SeoLead $t.SeoMore) +
    "<div class='cta-dark-box'><h2>Aracınıza Hangi Ölçü Uygun?</h2><p>Şasi kodunuza ve fren kaliper boşluğunuza birebir uyan $($t.Short.ToLower($TR)) jantları uzman ekibimizle doğrulayın.</p><a href='/iletisim/' class='btn-volt'>Fitment Danışmanına Sor</a></div></section></div></div>"

  $desc = "$($t.Title): $($ws.Count) model, $(DiaSpan $ws) çap ve $(KgSpan $ws) ağırlık aralığı. PCD, ET ofset tablosu ve araca özel fitment desteği."
  $entries = @($ws | ForEach-Object { , @($_.Url, $_.Full) })
  Save $path (Layout -Path $path -Title "$($t.Title) | JANTEEZ" -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path $t.Title $desc $entries), (CrumbLd $crumb)) -Nav $path)

  $catSummaryRows += , @("<a href='$path'>$($t.Title)</a>", "$($ws.Count) Model", (DiaSpan $ws), (KgSpan $ws), $brandNames)
  $catHubCards += "<li><article class='wheel-card'><a href='$path' class='wheel-card-img'>" + (Img $t.HeroImg $t.Title 'eager') + "</a><h3><a href='$path'>$($t.Title)</a></h3><p class='wheel-card-specs'>$(DiaSpan $ws) · $(KgSpan $ws)</p><p class='cat-hub-desc'>$($t.Def)</p><div class='wheel-card-actions'><a href='$path' class='btn-card-quote'>Jantları Gör</a></div></article></li>"
}

$path = '/kategori/'
$crumb = @(@('Ana Sayfa', '/'), @('Kategoriler', $path))
$desc = "Forged jantlar, Flow Forming jantlar ve Döküm jantlar. Üretim teknolojilerine göre 3 kategori ve $($Wheels.Count) modelin ağırlık, çap ve marka karşılaştırması."
$body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>Jant Kategorileri</h1><p>Forged (dövme), flow forming ve döküm üretim teknolojilerine göre jant kategorilerini inceleyin.</p></div></section>" +
  "<div class='container catalog-layout'>$(CatalogSidebar $TechPills $path 'Kategoriler')<div class='catalog-content'>" +
  "<section class='section-block' aria-labelledby='s-cgrid'><h2 class='section-heading-title' id='s-cgrid' style='font-size:1.35rem;margin-bottom:18px'>Üretim Teknolojisine Göre Jantlar</h2><ul class='cat-hub-grid'>$($catHubCards -join '')</ul></section>" +
  "<section class='section-block' aria-labelledby='s-ctbl'><h2 class='section-heading-title' id='s-ctbl' style='font-size:1.35rem;margin-bottom:16px'>Kategori Karşılaştırma Tablosu</h2>" + (SpecTable 'Kategorilere Göre Model Sayısı, Çap ve Ağırlık Aralığı' @('Kategori', 'Model', 'Çap Aralığı', 'Birim Ağırlık', 'Markalar') $catSummaryRows) +
  (CatSeoBox 'Üretim Teknolojisine Göre Jant Seçimi' 'Doğru jant seçimi yalnızca tasarımla sınırlı değildir; üretim teknolojisi jantın ağırlığını, darbe dayanımını ve aracınızın yol tutuş karakterini doğrudan belirler. JANTEEZ kataloğunda sürüş tarzınıza ve bütçenize uygun forged, flow forming ve döküm jant kategorilerini şeffaf teknik verilerle karşılaştırabilirsiniz.' @('Maksimum hafiflik ve pist seviyesi rijitlik arayan yüksek performanslı araçlar için forged jantlar, hafiflik ile erişilebilir fiyat dengesini hedefleyen spor sürüşler için flow forming jantlar, günlük kullanım ve dört mevsim dayanım için ise düşük basınçlı döküm jantlar öne çıkar.', 'Her kategori altında gerçek üretici ağırlık (kg), çap, genişlik, bijon (PCD) ve ofset (ET) verilerini inceleyebilir; aracınızın şasi koduna göre kesin uyum teyidi için fitment danışmanlarımızdan destek alabilirsiniz.')) +
  "<div class='cta-dark-box'><h2>Aracınız İçin Hangi Kategori Uygun?</h2><p>Sürüş tarzınıza, ağırlık hedefinize ve fren kaliper boşluğunuza göre doğru üretim sınıfını birlikte belirleyelim.</p><a href='/iletisim/' class='btn-volt'>Fitment Danışmanına Sor</a></div></section></div></div>"
$entries = @($Techs.Keys | ForEach-Object { , @("/kategori/$($Techs[$_].Slug)/", $Techs[$_].Title) })
Save $path (Layout -Path $path -Title 'Jant Kategorileri: Forged, Flow Forming ve Döküm Jantlar | JANTEEZ' -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path 'Jant Kategorileri' $desc $entries), (CrumbLd $crumb)) -Nav $path)

$path = '/kategori/tum-jantlar/'
$crumb = @(@('Ana Sayfa', '/'), @('Kategoriler', '/kategori/'), @('Tüm Jantlar', $path))
$desc = "BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS markalarına ait tüm $($Wheels.Count) jant modelini tek sayfada inceleyin."
$body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>Tüm Jantlar</h1><p>Forged, flow forming ve döküm üretim sınıflarındaki tüm jant modellerini marka veya kategoriye göre karşılaştırın.</p>" +
  "<dl class='hero-metrics'><div><dt>Model Sayısı</dt><dd>$($Wheels.Count) Model</dd></div><div><dt>Çap Aralığı</dt><dd>$(DiaSpan $Wheels)</dd></div><div><dt>Birim Ağırlık</dt><dd>$(KgSpan $Wheels)</dd></div></dl></div></section>" +
  "<div class='container catalog-layout' data-catalog-mode='all'>$(CatalogSidebar $BrandPills $path 'Markalar' $StylePills 'Üretim Tarzı')<div class='catalog-content'>" +
  "<section class='section-block' aria-labelledby='s-all'><h2 class='section-heading-title' id='s-all' style='font-size:1.35rem;margin-bottom:18px'>Tüm Jant Modelleri</h2>$(WheelGrid $Wheels 8)" +
  "<div class='catalog-empty' id='catEmpty' hidden><p></p><button type='button' class='btn-volt'>Filtreleri Temizle</button></div>" +
  (CatSeoBox 'JANTEEZ Jant Kataloğu Hakkında' 'JANTEEZ tüm jantlar kataloğunda BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS markalarına ait forged, flow forming ve döküm modelleri tek ekranda karşılaştırabilirsiniz. Sol menüdeki marka ve üretim tarzı filtreleriyle aracınıza uygun seçeneklere hızla ulaşabilirsiniz.' @('Katalogda yer alan her jant modeli; doğrulanmış çap, genişlik, bijon aralığı (PCD), ofset (ET) ve gerçek birim ağırlık bilgileriyle listelenir. Bu sayede aracınız için yalnızca görsel olarak değil, teknik açıdan da sürtmesiz ve titreşimsiz bir kurulum planlayabilirsiniz.', 'İlgilendiğiniz modelin detay sayfasından aracınıza özel ölçü ve teklif talebi iletebilir, Türkiye geneli sigortalı sevkiyat ve uzman fitment desteğiyle güvenle alışveriş yapabilirsiniz.')) +
  "<div class='cta-dark-box'><h2>Aracınıza Hangi Jant Uygun?</h2><p>Şasi kodunuza ve fren kaliperi boşluğunuza birebir uyan jant ölçülerini uzman ekibimizle doğrulayın.</p><a href='/iletisim/' class='btn-volt'>Fitment Danışmanına Sor</a></div></section></div></div>"
$entries = @($Wheels | ForEach-Object { , @($_.Url, $_.Full) })
Save $path (Layout -Path $path -Title "Tüm Jantlar: 8 Marka, $($Wheels.Count) Model | JANTEEZ" -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path 'Tüm Jantlar' $desc $entries), (CrumbLd $crumb)) -Js @('catalog') -Nav '/kategori/')

# ---------------------------------------------------------------- 3) 8 MARKA SAYFASI + MARKA DİZİNİ (/marka/*)
$brandSummaryRows = @()
$brandHubCards = @()
foreach ($k in $Brands.Keys) {
  $b = $Brands[$k]; $ws = @($BrandModels[$k]); $path = "/marka/$($b.Slug)-jant/"; $title = "$($b.Name) Jantlar"
  $techKeys = @($Techs.Keys | Where-Object { $tk = $_; @($ws | Where-Object Tech -eq $tk).Count })
  $techPlain = ($techKeys | ForEach-Object { $Techs[$_].Short }) -join ' / '
  $origins = (@($ws | Select-Object -ExpandProperty Origin -Unique)) -join ' · '
  $widMin = ($ws | Measure-Object WidMin -Minimum).Minimum; $widMax = ($ws | Measure-Object WidMax -Maximum).Maximum
  $widText = if ($widMin -eq $widMax) { $widMin.ToString('0.0', $Inv) + 'J' } else { $widMin.ToString('0.0', $Inv) + 'J–' + $widMax.ToString('0.0', $Inv) + 'J' }
  $crumb = @(@('Ana Sayfa', '/'), @('Markalar', '/marka/'), @($title, $path))

  $lead = "$($b.Name) jantlar; $(DiaSpan $ws) çap, $widText genişlik ve $(PcdSet $ws) bijon seçenekleriyle $techPlain üretim teknolojilerinde sunulur."
  $rows = @($ws | Sort-Object KgInch, Kg | ForEach-Object { , @("<a href='$($_.Url)'>$(H $_.Model)</a>", $Techs[$_.Tech].Short, $_.DiaText, $_.WidthText, $_.Pcd, $_.EtText, $_.WeightText) })

  $body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>$title</h1><p>$(H $lead)</p>" +
    "<dl class='hero-metrics'><div><dt>Model Sayısı</dt><dd>$($ws.Count) Model</dd></div><div><dt>Çap Aralığı</dt><dd>$(DiaSpan $ws)</dd></div><div><dt>Bijon (PCD)</dt><dd>$(PcdSet $ws)</dd></div><div><dt>Menşei</dt><dd>$(H $origins)</dd></div></dl></div></section>" +
    "<div class='container catalog-layout' data-catalog-mode='brand' data-page-brand='$($b.Slug)'>$(CatalogSidebar $BrandPills $path 'Markalar' $StylePills 'Üretim Tarzı')<div class='catalog-content'>" +
    "<section class='section-block' aria-labelledby='s-grid'><h2 class='section-heading-title' id='s-grid' style='font-size:1.35rem;margin-bottom:18px'>Tüm $title</h2>$(WheelGrid $ws 4)<div class='catalog-empty' id='catEmpty' hidden><p></p><button type='button' class='btn-volt'>Üretim Filtresini Temizle</button></div></section>" +
    "<section class='section-block' aria-labelledby='s-tbl'><h2 class='section-heading-title' id='s-tbl' style='font-size:1.35rem;margin-bottom:16px'>$title Teknik Ölçü Karşılaştırması</h2>" + (SpecTable "$title Ölçü ve Ağırlık Verileri" @('Model', 'Üretim', 'Çap', 'Genişlik', 'Bijon (PCD)', 'Ofset (ET)', 'Ağırlık') $rows) +
    "<div class='cta-dark-box'><h2>Aracınız İçin $($b.Name) Fitment Kontrolü</h2><p>Şasi kodunuza uygun $($b.Name) çap, genişlik ve ET kombinasyonunu birlikte belirleyelim.</p><a href='/iletisim/' class='btn-volt'>Teklif &amp; Uyum Sor</a></div></section></div></div>"

  $desc = "$($b.Name) jantlar: $($ws.Count) model, $(DiaSpan $ws) çap, $(PcdSet $ws) bijon ve ağırlık tablosu. Araca özel $($b.Name) fitment danışmanlığı."
  $entries = @($ws | ForEach-Object { , @($_.Url, $_.Full) })
  Save $path (Layout -Path $path -Title "$title | JANTEEZ" -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path $title $desc $entries), (CrumbLd $crumb)) -Js @('catalog') -Nav '/marka/')

  $brandSummaryRows += , @("<a href='$path'>$($b.Name) Jantlar</a>", (H $origins), "$($ws.Count) Model", (DiaSpan $ws), (PcdSet $ws), $techPlain)
  $lightLogos = @('oz-racing', 'enkei', 'vossen', 'rotiform', 'arceo')
  $logoFile = if ($lightLogos -contains $b.Slug) { "assets/brands/$($b.Slug)-light.webp" } else { "assets/brands/$($b.Slug).webp" }
  $brandHubCards += "<li><article class='wheel-card'><a href='$path' class='wheel-card-img brand-card-logo'>" + (Img $logoFile "$($b.Name) logosu" 'eager') + "</a><h3><a href='$path'>$($b.Name) Jantlar</a></h3><p class='wheel-card-specs'>$(DiaSpan $ws) · $techPlain</p><div class='wheel-card-actions'><a href='$path' class='btn-card-quote'>Jantları Gör</a></div></article></li>"
}

$path = '/marka/'
$crumb = @(@('Ana Sayfa', '/'), @('Markalar', $path))
$desc = "BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS jantlar. 8 marka, $($Wheels.Count) model teknik ölçü ve ağırlık karşılaştırması."
$body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>Jant Markaları</h1><p>Dövme (forged), akış şekillendirmeli (flow forming) ve OEM+ alaşım jant markalarını tek çatı altında inceleyin.</p></div></section>" +
  "<div class='container catalog-layout'>$(CatalogSidebar $BrandPills $path 'Markalar' $StylePills 'Üretim Tarzı')<div class='catalog-content'>" +
  "<section class='section-block' aria-labelledby='s-bgrid'><h2 class='section-heading-title' id='s-bgrid' style='font-size:1.35rem;margin-bottom:18px'>Markalara Göre Jantlar</h2><ul class='wheel-grid'>$($brandHubCards -join '')</ul></section>" +
  "<section class='section-block' aria-labelledby='s-btbl'><h2 class='section-heading-title' id='s-btbl' style='font-size:1.35rem;margin-bottom:16px'>Marka Karşılaştırma Tablosu</h2>" + (SpecTable 'Markalara Göre Çap, Bijon ve Üretim Teknolojisi' @('Marka', 'Menşei', 'Model', 'Çap Aralığı', 'Bijon (PCD)', 'Üretim') $brandSummaryRows) + '</section></div></div>'
$entries = @($Brands.Keys | ForEach-Object { , @("/marka/$($Brands[$_].Slug)-jant/", "$($Brands[$_].Name) Jantlar") })
Save $path (Layout -Path $path -Title 'Jant Markaları: BBS, HRE, Vossen, OZ, Enkei, Arceo, CMS | JANTEEZ' -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path 'Jant Markaları' $desc $entries), (CrumbLd $crumb)) -Nav '/marka/')

# ---------------------------------------------------------------- 4) 4 TEKNİK REHBER MAKALESİ + REHBER DİZİNİ (/rehber/*)
$Guides = [ordered]@{}
function Guide([string]$slug, [string]$tag, [string]$h1, [string]$title, [string]$desc, [string]$lead, [string]$cardsHtml, $faq, $related) {
  $path = "/rehber/$slug/"
  $crumb = @(@('Ana Sayfa', '/'), @('Teknik Rehber', '/rehber/'), @($h1, $path))
  $faqItems = ($faq | ForEach-Object { "<div class='faq-item'><h3>$($_[0])</h3><p>$($_[1])</p></div>" }) -join ''
  $relLinks = ($related | ForEach-Object { "<a href='$($_[0])'>$($_[1]) →</a>" }) -join ''
  $body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>$h1</h1><p>$lead</p></div></section>" +
    "<div class='container guide-main'><article class='guide-article'>$cardsHtml" +
    "<section class='guide-card' aria-labelledby='s-faq'><h2 id='s-faq'>Sıkça Sorulan Sorular</h2>$faqItems</section>" +
    "<nav class='guide-card' aria-labelledby='s-rel'><h2 id='s-rel'>İlgili Konular ve Jantlar</h2><div class='related-pills'>$relLinks</div></nav>" +
    "<div class='cta-dark-box'><h2>Aracınızın Ölçüsünden Emin Değil misiniz?</h2><p>Şasi kodunuzu iletin; çamurluk hizası ve kaliper boşluğunu sıfır sürtme toleransıyla hesaplayalım.</p><div class='cta-actions'><a href='/iletisim/' class='btn-volt'>Fitment Danışmanına Sor</a><a href='/marka/' class='btn-dark-outline'>Jant Markalarını İncele</a></div></div>" +
    '</article></div>'
  $art = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'Article'; '@id' = "$Site$path#article"; headline = $h1; description = $desc; inLanguage = 'tr-TR'
    datePublished = $Today; dateModified = $Today; author = $OrgRef; publisher = $OrgRef; mainEntityOfPage = "$Site$path"; image = "$Site/assets/wheels-v2/bbs-chr/1.webp" }
  $fq = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'FAQPage'; mainEntity = @($faq | ForEach-Object { [ordered]@{ '@type' = 'Question'; name = (StripTags $_[0]); acceptedAnswer = [ordered]@{ '@type' = 'Answer'; text = (StripTags $_[1]) } } }) }
  Save $path (Layout -Path $path -Title "$title | JANTEEZ" -Desc $desc -Css @('guide') -Body $body -LdList @($art, $fq, (CrumbLd $crumb), $OrgLd) -Nav '/rehber/')
  $script:Guides[$slug] = @($path, $tag, $h1, $desc)
}

# 4a) ET Rehberi
$etRows = @(foreach ($pair in @(@(8.5, 35), @(9.0, 35), @(9.0, 30), @(9.0, 42), @(8.0, 25))) {
  $dw = ($pair[0] - 8.0) * 12.7; $de = $pair[1] - 35
  , @("$($pair[0].ToString('0.0', $Inv))J ET$($pair[1])", (Mm ($dw - $de)), (Mm ($dw + $de)))
})
$etCards = "<section class='guide-card' aria-labelledby='g1'><h2 id='g1'>Pozitif, Sıfır ve Negatif ET Ne Anlama Gelir?</h2><p>ET işareti, göbek bağlantı yüzeyinin jant orta eksenine göre konumunu milimetre cinsinden ifade eder.</p>" +
  "<dl class='def-grid'><div><dt>Pozitif ET (Örn: ET35, ET45)</dt><dd>Bağlantı yüzeyi orta eksenin dış tarafındadır. Modern binek ve SUV araçların tamamına yakını pozitif ET kullanır.</dd></div><div><dt>Sıfır ET (ET0)</dt><dd>Bağlantı yüzeyi jant genişliğinin tam merkez ekseniyle aynı hizadadır.</dd></div><div><dt>Negatif ET (Örn: ET-12)</dt><dd>Bağlantı yüzeyi orta eksenin iç tarafında kalır; jant çemberi dışa doğru derinleşir ve genellikle widebody / off-road kurulumlarında görülür.</dd></div></dl></section>" +
  "<section class='guide-card' aria-labelledby='g2'><h2 id='g2'>ET Değeri Düştükçe Jant Nereye Kayar?</h2><p>ET değeri küçüldükçe jant çamurluğun dışına doğru çıkar. Aynı genişlikteki bir jantta ET45 yerine ET35 seçmek, dış yüzeyi 10 mm dışarı taşırken iç tarafta amortisör ile jant arasındaki boşluğu 10 mm artırır.</p><p>Tersine yüksek ET değeri jantı içeri çeker; aşırı yüksek ET'de iç çember amortisör kovanına veya fren kaliperine temas edebilir.</p></section>" +
  "<section class='guide-card' aria-labelledby='g3'><h2 id='g3'>Genişlik (J) ve ET Değişimi Birlikte Nasıl Hesaplanır?</h2><p>Çamurluk hizasını yalnızca ET belirlemez; inç cinsinden jant genişliği de her iki yöne simetrik etki eder (1 inç = 25,4 mm).</p><div class='formula-box'>Dışa Çıkma (mm) = (Yeni Genişlik − Eski Genişlik) × 12,7 − (Yeni ET − Eski ET)<br>İçe Yaklaşma (mm) = (Yeni Genişlik − Eski Genişlik) × 12,7 + (Yeni ET − Eski ET)</div>" +
  (SpecTable '8.0J ET35 Fabrika Ölçüsüne Göre Konum Değişimi' @('Yeni Jant Ölçüsü', 'Çamurluğa Doğru (Dış)', 'Amortisöre Doğru (İç)') $etRows) + '</section>'
Guide 'et-degeri-nedir' 'Ofset & Fitment Matematiği' 'Jant ET Değeri (Offset) Nedir?' 'Jant ET Değeri (Offset) Nedir? Hesaplama ve Çamurluk Hizası' `
  'Jant ET (offset) değeri nedir, düştükçe jant dışarı mı çıkar? Genişlik (J) ve ET değişimine göre çamurluk hizası hesaplama formülü ve karşılaştırma tablosu.' `
  'ET (Einpresstiefe / Offset), jantın araç göbeğine temas eden montaj yüzeyi ile jant genişliğinin merkez çizgisi arasındaki milimetrik mesafedir; tekerleğin çamurluk içindeki duruşunu doğrudan belirler.' $etCards `
  @(@('ET değeri jantın neresinde yazar?', 'Jantın iç kollarının arkasında veya göbek çevresinde genişlik bilgisiyle birlikte (örneğin 8.5Jx19 ET35 şeklinde) kabartma olarak yer alır.'),
    @('Spacer kullanmak ET değerini nasıl etkiler?', 'Spacer kalınlığı mevcut ET değerinden düşülür. ET40 bir janta 12 mm spacer takıldığında efektif ofset ET28 olur.'),
    @('Kademeli (staggered) kurulumda ön ve arka ET neden farklıdır?', 'Arkadan itişli performans araçlarında arka jant daha geniş (ör. ön 8.5J, arka 10.0J) seçildiği için çamurluk hizasını dengelemek adına arka ET değeri farklı kalibre edilir.')) `
  @(@('/rehber/pcd-bijon-araligi-nedir/', 'Bijon Aralığı (PCD) Nedir?'), @('/rehber/merkez-capi-cb-nedir/', 'Merkez Çapı (CB) Nedir?'), @('/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar'))

# 4b) PCD Rehberi
$pcdCards = "<section class='guide-card' aria-labelledby='g1'><h2 id='g1'>4, 5 ve 6 Bijonlu Jantlarda PCD Nasıl Ölçülür?</h2><p>4 ve 6 bijonlu jantlarda karşılıklı iki bijon deliğinin merkezleri arasındaki mesafe doğrudan PCD çapını verir. 5 bijonlu jantlarda karşılıklı delik bulunmadığı için komşu iki delik arası mesafe 1,701 katsayısıyla çarpılır.</p>" +
  (SpecTable 'Bijon Sayısına Göre PCD Hesaplama' @('Bijon Sayısı', 'Pratik Ölçüm Yöntemi') @(@('4 Bijon', 'Karşılıklı iki delik merkezi arası mesafe (veya komşu mesafe × 1,414)'), @('5 Bijon', 'Komşu iki delik merkezi arası mesafe × 1,701 (Örn: 65,8 mm × 1,701 = 112 mm)'), @('6 Bijon', 'Karşılıklı iki delik merkezi arası doğrudan mesafe'))) + '</section>' +
  "<section class='guide-card' aria-labelledby='g2'><h2 id='g2'>Türkiye'deki Otomobillerde Yaygın PCD Ölçüleri</h2><p>Aynı markanın farklı nesilleri farklı PCD kullanabilir; örneğin BMW F30 kasada 5x120 kullanırken G20 kasada 5x112 standardına geçmiştir.</p>" +
  (SpecTable 'Araç Gruplarına Göre Yaygın Bijon (PCD) Standartları' @('PCD Ölçüsü', 'Başlıca Uyumlu Araç Grupları') @(
    @('5x112', 'BMW G Serisi (G20, G30, G80), Mercedes-Benz C/E/GLC, Audi A3/A4/A6, VW Golf/Passat/Tiguan, Cupra, Seat, Skoda'),
    @('5x114.3', 'Togg T10X/T10F, Tesla Model Y/3, Honda Civic, Toyota Corolla/C-HR, Chery Tiggo/Omoda, Hyundai, Kia, Renault Megane 4'),
    @('5x120', 'BMW E ve F Serisi (E90, F30, F10, F32), Honda Civic Type-R FK8/FL5'),
    @('5x100', 'VW Polo (AW), Audi A1, Skoda Fabia/Scala, Subaru BRZ'),
    @('4x100', 'Renault Clio 4/5, Fiat Grande Punto, Hyundai i20, Mazda MX-5 ND'),
    @('5x98', 'Fiat Egea, Fiat Doblo, Alfa Romeo Giulietta')
  )) + '</section>'
Guide 'pcd-bijon-araligi-nedir' 'Bağlantı Standartları' 'Jant PCD (Bijon Aralığı) Nedir?' 'Jant PCD (Bijon Aralığı) Nedir? 5x112, 5x114.3, 5x120 Araç Tablosu' `
  'Jant bijon aralığı (PCD) nedir ve nasıl ölçülür? 5x112, 5x114.3, 5x120 ve 4x100 bijon ölçülerinin uyumlu olduğu araçlar tablosu.' `
  'PCD (Pitch Circle Diameter), bijon deliklerinin merkezlerinden geçen hayali çemberin milimetre cinsinden çapıdır. 5x112 ölçüsü, 112 mm çaplı daire üzerine dizilmiş 5 bijon deliğini ifade eder.' $pcdCards `
  @(@('5x112 jant 5x114.3 araca takılır mı?', 'Standart bijonlarla doğrudan takılmamalıdır; 2,3 mm eksen farkı saplamalarda kesme gerilimi ve yüksek hızda titreşim üretir.'),
    @('BMW F30 jantı yeni kasa G20 ile uyumlu mudur?', 'Hayır. F30 kasa 5x120 PCD ve 72,6 mm göbek çapı kullanırken G20 kasa 5x112 PCD ve 66,6 mm göbek çapına sahiptir.')) `
  @(@('/rehber/et-degeri-nedir/', 'Jant ET Değeri Nedir?'), @('/rehber/merkez-capi-cb-nedir/', 'Merkez Çapı (CB) Nedir?'), @('/marka/', 'Markalara Göre Jantlar'))

# 4c) CB Rehberi
$cbCards = "<section class='guide-card' aria-labelledby='g1'><h2 id='g1'>Hub-Centric (Göbek Merkezli) Montaj Neden Kritiktir?</h2><p>Otomobilin aks yükünü bijonlar değil, tekerlek göbeğindeki (hub) merkezleme çıkıntısı taşır. Bijonların görevi jantı göbek yüzeyine eksenel kuvvetle bastırmaktır.</p><p>Satış sonrası (aftermarket) performans jantları birden fazla markaya uyum sağlamak için geniş merkez çapıyla (ör. 72,6 mm veya 73,1 mm) üretilir ve aracın orijinal göbek ölçüsüne (ör. 66,6 mm veya 57,1 mm) hassas merkezleme bileziği (hub ring) ile sıfır boşlukla oturtulur.</p></section>" +
  "<section class='guide-card' aria-labelledby='g2'><h2 id='g2'>Markalara Göre Yaygın Göbek Çapı (CB) Değerleri</h2>" +
  (SpecTable 'Otomobil Üreticilerine Göre Göbek Çapı (Center Bore)' @('Otomobil Grubu', 'Göbek Çapı (CB)') @(
    @('Volkswagen, Skoda, Seat, Audi A3', '57,1 mm'),
    @('Audi A4 / A5 / A6 / Q5 (B8 ve sonrası)', '66,5 mm'),
    @('Mercedes-Benz & BMW G Serisi', '66,6 mm'),
    @('BMW E ve F Serisi', '72,6 mm'),
    @('Toyota & Renault & Dacia', '60,1 mm'),
    @('Honda', '64,1 mm'),
    @('Hyundai, Kia, Mitsubishi, Mazda', '67,1 mm'),
    @('Fiat (Egea, Linea, 500)', '58,1 mm')
  )) + '</section>'
Guide 'merkez-capi-cb-nedir' 'Titreşimsiz Montaj' 'Jant Merkez Çapı (CB) ve Bilezik Nedir?' 'Jant Merkez Çapı (CB) Nedir? Merkezleme Bileziği ve Göbek Tablosu' `
  'Jant merkez çapı (Center Bore - CB) nedir, merkezleme bileziği ne işe yarar? BMW, Mercedes, Audi, VW, Honda ve Renault göbek çapı tablosu.' `
  'Center Bore (CB), jantın tam merkezindeki göbek yuvasının milimetre cinsinden iç çapıdır. Yüksek hızda direksiyon titremesini önleyen birincil uyum parametresidir.' $cbCards `
  @(@('Merkezleme bileziği olmadan montaj yapılırsa ne olur?', 'Jant eksenden milimetrenin onda biri kadar dahi kaçık sıkılsa 90–120 km/s bandında balans makinesinin çözemediği direksiyon titremesi oluşur.'),
    @('Alüminyum bilezik mi polikarbon bilezik mi tercih edilmeli?', 'Günlük sürüşte yüksek kaliteli polikarbon bilezik korozyon ve kaynama yapmadığı için pratiktir; ağır pist frenlemelerinde ise ısıya dayanıklı CNC alüminyum bilezik önerilir.')) `
  @(@('/rehber/pcd-bijon-araligi-nedir/', 'Bijon Aralığı (PCD) Nedir?'), @('/rehber/et-degeri-nedir/', 'Jant ET Değeri Nedir?'), @('/iletisim/', 'Fitment Danışmanı'))

# 4d) Üretim Yöntemleri Farkı
$inches = @($Wheels | Select-Object -ExpandProperty KgInch | Sort-Object -Unique)
$wRows = @(foreach ($inch in $inches) {
  $r = @("$inch İnç")
  foreach ($k in @('forged', 'flow', 'cast')) {
    $s = @($Wheels | Where-Object { $_.KgInch -eq $inch -and $_.Tech -eq $k })
    $r += $(if ($s.Count) { "$(Kg (($s | Measure-Object Kg -Average).Average)) kg ($($s.Count) model)" } else { '—' })
  }
  , $r
})
$techCardsHtml = "<section class='guide-card' aria-labelledby='g1'><h2 id='g1'>Üç Üretim Teknolojisi Nasıl Ayrışır?</h2>" +
  "<dl class='def-grid'><div><dt>1. Forged (Dövme Alüminyum)</dt><dd>6061-T6 yekpare alüminyum kütük binlerce ton basınç altında dövülerek gözeneksiz hale getirilir ve CNC ile işlenir. En hafif ve en yüksek mukavemetli sınıftır.</dd></div>" +
  "<div><dt>2. Flow Forming (MAT / HLT / Hybrid Forged)</dt><dd>Döküm gövdenin çember bölgesi ısıtılarak yüksek basınçlı merdanelerle uzatılır. Döküm janta göre %15–25 ağırlık tasarrufu ve dövmeye yakın çember darbe direnci sağlar.</dd></div>" +
  "<div><dt>3. Düşük Basınçlı Döküm (Cast)</dt><dd>Alaşımın kontrollü basınçla kalıba basılmasıyla üretilir. Günlük sürüş, dört mevsim kullanım ve OEM+ projeler için en erişilebilir maliyet/dayanım dengesini sunar.</dd></div></dl></section>" +
  "<section class='guide-card' aria-labelledby='g2'><h2 id='g2'>Üretim Teknolojisi Karşılaştırma Tablosu</h2>" +
  (SpecTable 'Forged, Flow Forming ve Döküm Karşılaştırması' @('Kriter', 'Forged (Dövme)', 'Flow Forming', 'Döküm (Cast)') @(
    @('Birim Ağırlık', 'En Hafif (7,9 – 9,2 kg)', 'Hafif (7,8 – 10,6 kg)', 'Standart (9,3 – 11,1 kg)'),
    @('Metal Lif Yapısı', 'Sıkıştırılmış yönlü lif', 'Çemberde sıkılaştırılmış lif', 'İzotropik döküm kristal'),
    @('Kaliper Boşluğu', 'Maksimum (ince kol kesiti)', 'Geniş', 'Standart OEM uyumlu'),
    @('İdeal Kullanım', 'Süper spor, pist, yüksek tork', 'Performanslı günlük & spor sürüş', 'Günlük konfor, SUV ve kışlık takım')
  )) + '</section>' +
  "<section class='guide-card' aria-labelledby='g3'><h2 id='g3'>JANTEEZ Kataloğunda Çapa Göre Ortalama Ağırlıklar</h2><p>Aşağıdaki veriler katalogdaki $($Wheels.Count) modelin üretici ağırlık değerlerinden çapa göre hesaplanmıştır:</p>" +
  (SpecTable 'Jant Çapı ve Üretim Yöntemine Göre Ortalama Birim Ağırlık' @('Jant Çapı', 'Forged', 'Flow Forming', 'Döküm') $wRows) + '</section>'
Guide 'forged-flow-forming-dokum-jant-farki' 'Üretim Mühendisliği' 'Forged, Flow Forming ve Döküm Jant Farkı' 'Forged, Flow Forming ve Döküm Jant Farkı: Ağırlık ve Dayanım' `
  'Forged (dövme), flow forming ve döküm (cast) jant arasındaki ağırlık, dayanım ve üretim farkları. 17–20 inç gerçek katalog ağırlık karşılaştırması.' `
  'Jantın ağırlığını, çukur dayanımını ve fren soğutma performansını dış tasarımından çok alüminyumun şekillendirildiği üretim teknolojisi belirler.' $techCardsHtml `
  @(@('Hybrid Forged veya FlowForm gerçek dövme jant mıdır?', 'Hayır. HRE FlowForm, Vossen Hybrid Forged, Enkei MAT ve OZ HLT isimleri akış şekillendirme (flow forming) teknolojisinin marka tescilli adlarıdır.'),
    @('Janttan 2 kg hafiflemek sürüşte neyi değiştirir?', 'Yaylanmayan kütledeki her 1 kg azalma; süspansiyonun asfalt bozukluklarına daha hızlı tepki vermesini, fren mesafesinin kısalmasını ve direksiyon çevikliğini doğrudan iyileştirir.')) `
  @(@('/kategori/forged-jantlar/', 'Forged Jantlar'), @('/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar'), @('/kategori/dokum-jantlar/', 'Döküm Jantlar'))

# 4e) Rehber Dizini (/rehber/)
$path = '/rehber/'
$crumb = @(@('Ana Sayfa', '/'), @('Teknik Rehber', $path))
$hubCards = ($Guides.Keys | ForEach-Object {
  $g = $Guides[$_]
  "<li><a href='$($g[0])' class='guide-hub-card'><span>$($g[1])</span><h3>$($g[2])</h3><p>$($g[3])</p><strong>Rehberi İncele →</strong></a></li>"
}) -join ''
$desc = 'JANTEEZ teknik jant ve fitment rehberi: ET (offset) hesabı, PCD bijon aralığı tablosu, merkez çapı (CB) ve Forged / Flow Forming / Döküm üretim farkları.'
$body = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>Teknik Jant &amp; Fitment Rehberi</h1><p>Aracınıza sıfır sürtme ve tam göbek uyumuyla jant seçerken bilmeniz gereken tüm mühendislik ölçüleri, hesaplama formülleri ve araç uyum tabloları.</p></div></section>" +
  "<div class='container section-block'><section aria-labelledby='s-guides'><h2 class='section-heading-title' id='s-guides' style='font-size:1.35rem;margin-bottom:20px'>Tüm Rehber Başlıkları</h2><ul class='guide-hub-grid'>$hubCards</ul></section></div>"
$entries = @($Guides.Keys | ForEach-Object { , @($Guides[$_][0], $Guides[$_][2]) })
Save $path (Layout -Path $path -Title 'Teknik Jant Rehberi: ET, PCD, CB ve Üretim Farkları | JANTEEZ' -Desc $desc -Css @('category') -Body $body -LdList @((CollectionLd $path 'Teknik Jant Rehberi' $desc $entries), (CrumbLd $crumb)) -Nav '/rehber/')

# ---------------------------------------------------------------- 5) ANA SAYFA (/)
$capAll = (16..20 | ForEach-Object { "<option>$_ inç</option>" }) -join ''
$heroForm = CleanForm 'JANTEEZ Ana Sayfa Fitment Talebi' (
  "<div class='j-form-row'>" + (Field 'Araç Markası' "<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Marka Seçin</option>$vehOpts<option value='Diğer'>Diğer</option></select>") + (Field 'Model / Kasa Kodu' "<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>") + '</div>' +
  "<div class='j-form-row'>" + (Field 'Hedef Çap' "<select name='cap' data-l='Hedef Çap'><option value=''>Tüm Çaplar (16""-20"")</option>$capAll</select>") + (Field 'Telefon' $TelInput) + '</div>'
) 'Uyumlu Modelleri & Teklif Al'

$promoCards = foreach ($k in @('forged', 'flow', 'cast')) {
  $t = $Techs[$k]; $ws = @($Wheels | Where-Object Tech -eq $k)
  $rb = if ($t.Ribbon) { " $($t.Ribbon)" } else { '' }
  "<a href='/kategori/$($t.Slug)/' class='promo-card'><div class='promo-ribbon'><span class='ribbon-line$rb'></span><span class='ribbon-line$rb'></span><span class='ribbon-line$rb'></span></div>" +
    "<div class='promo-head'><span class='promo-kicker'>$($t.HomeKicker)</span><h3>$($t.Title)</h3><p class='promo-desc'>$($t.Def)</p></div>" +
    "<div class='promo-image-box'>" + (Img $t.HeroImg $t.Title 'eager') + "</div>" +
    "<div class='promo-meta-footer'><span>Jantları Gör →</span></div></a>"
}

$featuredIds = @('bbs-fir', 'bbs-chr', 'hre-p101', 'hre-ff10', 'vossen-hf5', 'oz-ultraleggera', 'enkei-rpf1', 'arceo-roma')
$featuredWheels = @($featuredIds | ForEach-Object { $fid = $_; $Wheels | Where-Object Id -eq $fid | Select-Object -First 1 })

$brandBadges = ($Brands.Keys | ForEach-Object {
  $b = $Brands[$_]
  "<a href='/marka/$($b.Slug)-jant/' class='brand-box-badge' aria-label='$($b.Name) Jantlar'>" + (Img "assets/brands/$($b.Slug).webp" $b.Name 'lazy') + "</a>"
}) -join ''

$marqueeItems = ($Brands.Keys | ForEach-Object {
  $b = $Brands[$_]
  "<a href='/marka/$($b.Slug)-jant/' class='marquee-brand' aria-label='$($b.Name) Jantlar'>" + (Img "assets/brands/$($b.Slug).webp" $b.Name 'eager') + "</a>"
}) -join ''
$marqueeItemsDup = ($Brands.Keys | ForEach-Object {
  $b = $Brands[$_]
  "<a href='/marka/$($b.Slug)-jant/' class='marquee-brand' tabindex='-1' aria-hidden='true'>" + (Img "assets/brands/$($b.Slug).webp" '' 'eager') + "</a>"
}) -join ''

$guidePreviews = ($Guides.Keys | ForEach-Object {
  $g = $Guides[$_]
  "<a href='$($g[0])' class='guide-preview-card'><span class='guide-tag'>$($g[1])</span><h3>$($g[2])</h3><p>$($g[3])</p><span class='guide-more'>İncele →</span></a>"
}) -join ''

$homeBody = @"
<section class='hero-template-wrap'>
  <div class='hero-video-bg-container' id='heroVideoBox' data-poster='/assets/wheels-v2/bbs-chr/1.webp'>
    <div class='hero-video-overlay'></div>
  </div>
  <div class='container hero-content-relative'>
    <div>
      <h1 class='hero-headline'>ARACINIZA UYGUN JANTI SEÇİN,<br><span class='highlight'>KUSURSUZ FİTMENT</span> İLE TESLİM ALIN</h1>
      <p class='hero-subtext'>BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS jantlarda şasi kodunuza göre bijon (PCD), ofset (ET) ve fren kaliperi uyumu doğrulanmış performans ve OEM+ modeller.</p>
      <div class='hero-quick-links'>
        <a href='/kategori/forged-jantlar/' class='hero-pill-link'>Forged Jantlar</a>
        <a href='/kategori/flow-forming-jantlar/' class='hero-pill-link'>Flow Forming Jantlar</a>
        <a href='/kategori/dokum-jantlar/' class='hero-pill-link'>Döküm Jantlar</a>
        <a href='/marka/' class='hero-pill-link'>Tüm Markalar</a>
      </div>
    </div>
    <aside class='hero-selector-card' aria-labelledby='h-quick'>
      <h2 id='h-quick'>Araca Özel Fitment &amp; Teklif</h2>
      <p>Aracınızı seçin; şasi koduna tam uyumlu jant alternatiflerini ve takım fiyatını iletelim.</p>
      $heroForm
    </aside>
  </div>
</section>

<section class='brand-marquee-strip' aria-label='Jant markaları'>
  <div class='brand-marquee-viewport'>
    <div class='brand-marquee-track'>
      <div class='brand-marquee-group'>$marqueeItems$marqueeItemsDup</div>
      <div class='brand-marquee-group' aria-hidden='true'>$marqueeItemsDup$marqueeItemsDup</div>
    </div>
  </div>
</section>

<section class='section-block' aria-labelledby='s-cols'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-cols'>Üretim Teknolojisine Göre Jantlar</h2>
      <p class='section-heading-subtitle'>Sürüş karakterinize ve ağırlık hedefinize göre forged, flow forming ve döküm jantlar.</p>
    </div>
    <div class='promo-triplet-grid'>$($promoCards -join '')</div>
  </div>
</section>

<section class='section-block featured-section' aria-labelledby='s-feat'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-feat'>Öne Çıkan Jantlar</h2>
      <p class='section-heading-subtitle'>Gerçek üretici ağırlık (kg), bijon (PCD) ve ofset (ET) verileriyle en çok talep gören jantlar.</p>
    </div>
    <div class='cat-pill-row'>
      <a href='/kategori/tum-jantlar/' class='cat-pill dark'>Tüm Jantlar</a>
      <a href='/kategori/forged-jantlar/' class='cat-pill'>Forged Jantlar</a>
      <a href='/kategori/flow-forming-jantlar/' class='cat-pill'>Flow Forming Jantlar</a>
      <a href='/kategori/dokum-jantlar/' class='cat-pill'>Döküm Jantlar</a>
    </div>
    $(WheelGrid $featuredWheels 4)
    <div class='btn-center-wrap'><a href='/marka/' class='btn-volt'>Tüm Markaları ve Jantları Gör</a></div>
  </div>
</section>

<section class='brands-banner-strip' aria-labelledby='s-brands'>
  <div class='container brands-container-grid'>
    <div class='brand-text-col'>
      <h2 id='s-brands'>Jant Markaları</h2>
      <p>TÜV, JWL ve ECE-R124 güvenlik standartlarında dünya ve Türkiye lideri üreticiler.</p>
    </div>
    <div class='brand-logos-row'>$brandBadges</div>
  </div>
</section>

<section class='section-block' aria-labelledby='s-guide'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-guide'>Teknik Fitment Rehberi</h2>
      <p class='section-heading-subtitle'>Doğru çap, ofset (ET), bijon aralığı ve göbek merkezlemesi için hazırladığımız mühendislik rehberleri.</p>
    </div>
    <div class='guide-preview-grid'>$guidePreviews</div>
  </div>
</section>
"@

$siteLd = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'WebSite'; '@id' = "$Site/#website"; name = 'JANTEEZ'; url = "$Site/"; inLanguage = 'tr-TR'; publisher = $OrgRef }
Save '/' (Layout -Path '/' -Title 'JANTEEZ | Premium & Performans Jantlar' -Desc 'BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS jantlar. Şasi koduna göre doğrulanmış PCD, ET ofset, ağırlık verileri ve fitment danışmanlığı.' -Css @('home', 'form') -Body $homeBody -LdList @($OrgLd, $siteLd) -Js @('home', 'form') -Preload '/assets/wheels-v2/bbs-fir/1.webp' -Nav '/')

# ---------------------------------------------------------------- 6) KURUMSAL (/hakkimizda/ ve /iletisim/)
$path = '/hakkimizda/'
$crumb = @(@('Ana Sayfa', '/'), @('Hakkımızda', $path))
$bl = ($Brands.Keys | ForEach-Object { "<li><a href='/marka/$($Brands[$_].Slug)-jant/'>$($Brands[$_].Name) Jantlar</a> — $($BrandModels[$_].Count) model ($(DiaSpan $BrandModels[$_]))</li>" }) -join ''
$aboutBody = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>JANTEEZ Nedir?</h1><p>JANTEEZ, dünyanın önde gelen performans ve tasarım jant markalarını şasi bazlı teknik doğrulama disipliniyle sunan çok markalı dijital jant platformudur.</p></div></section>" +
  "<div class='container guide-main'><article class='guide-article'>" +
  "<section class='guide-card' aria-labelledby='a1'><h2 id='a1'>Önce Teknik Uyum, Sonra Kusursuz Duruş</h2><p>Jant seçiminde yalnızca görsel beğeniye odaklanmak; çamurluk sürtmesi, kaliper teması veya yüksek hızda direksiyon titreşimi gibi sorunlara yol açar. JANTEEZ, katalogdaki her model için gerçek birim ağırlık (kg), üretim yöntemi (Forged / Flow Forming / Cast), bijon aralığı ve ET ofset sınırlarını şeffaf biçimde yayımlar.</p><p>Her ön talep; aracın kasa koduna, süspansiyon geometrisine ve fren kaliperi hacmine göre kontrol edildikten sonra siparişe dönüştürülür.</p></section>" +
  "<section class='guide-card' aria-labelledby='a2'><h2 id='a2'>Beş Aşamalı Fitment Doğrulama Standartlarımız</h2><dl class='def-grid'>" +
    "<div><dt>1. Bijon Çemberi (PCD)</dt><dd>Araç aks göbeği ile jant delik ekseninin birebir örtüşmesi.</dd></div>" +
    "<div><dt>2. Merkez Çapı (Center Bore)</dt><dd>Araca özel merkezleme bileziği ile sıfır eksenel kaçıklık ve titreşimsiz sürüş.</dd></div>" +
    "<div><dt>3. Ofset (ET) ve Genişlik (J)</dt><dd>İçte amortisör kovanına, dışta çamurluk dudağına sürtmeyen milimetrik hiza.</dd></div>" +
    "<div><dt>4. Fren Kaliperi Boşluğu</dt><dd>Çok pistonlu performans kaliperleriyle kol arka kesiti arasında güvenli termal ve mekanik mesafe.</dd></div>" +
    "<div><dt>5. Aks Yükü ve Lastik Kesiti</dt><dd>Elektrikli araçlar, ağır SUV'lar ve yüksek torklu spor sedanlar için TÜV/JWL yük endeksi uyumu.</dd></div></dl></section>" +
  "<section class='guide-card' aria-labelledby='a3'><h2 id='a3'>Katalogdaki Jant Markaları</h2><ul>$bl</ul></section>" +
  "<div class='cta-dark-box'><h2>Aracınız İçin Doğru Kurulumu Planlayalım</h2><p>Model ve kasa kodunuzu paylaşın; mühendislik verilerine dayalı fitment önerimizi hızla iletelim.</p><a href='/iletisim/' class='btn-volt'>Fitment Danışmanına Ulaşın</a></div>" +
  '</article></div>'
$aboutLd = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'AboutPage'; '@id' = "$Site$path#page"; url = "$Site$path"; name = 'JANTEEZ Hakkımızda'; inLanguage = 'tr-TR'; mainEntity = $OrgRef; isPartOf = @{ '@id' = "$Site/#website" } }
Save $path (Layout -Path $path -Title 'Hakkımızda & Fitment Yaklaşımımız | JANTEEZ' -Desc 'JANTEEZ kimdir? 8 jant markası, 5 aşamalı şasi ve kaliper fitment doğrulama süreci ve güvenilir sevkiyat altyapısı.' -Css @('guide') -Body $aboutBody -LdList @($aboutLd, $OrgLd, (CrumbLd $crumb)) -Nav $path)

$path = '/iletisim/'
$crumb = @(@('Ana Sayfa', '/'), @('İletişim', $path))
$cForm = CleanForm 'JANTEEZ İletişim & Fitment Formu' (
  "<div class='j-form-row'>" + (Field 'Adınız Soyadınız' "<input name='ad' data-l='Ad Soyad' required autocomplete='name' placeholder='Ad Soyad'>") + (Field 'Telefon Numaranız' $TelInput) + '</div>' +
  "<div class='j-form-row'>" + (Field 'Araç Markası' "<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Araç Markası Seçin</option>$vehOpts<option value='Diğer'>Diğer</option></select>") + (Field 'Araç Modeli / Kasa' "<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>") + '</div>' +
  (Field 'İlgilendiğiniz Marka / Çap' "<input name='jant' data-l='Hedef Jant' autocomplete='off' placeholder='Örn: BBS CH-R 19 inç'>") +
  (Field 'Notunuz (Fren Paketi, Staggered Tercihi vb.)' "<textarea name='mesaj' data-l='Mesaj' placeholder='Varsa büyük fren kaliperi, spor yay veya kademeli ön/arka genişlik tercihinizi belirtebilirsiniz.'></textarea>")
) 'Fitment & Fiyat Teklifi İste'

$contactBody = "<section class='page-hero'><div class='container'>$(Crumbs $crumb)<h1>İletişim &amp; Fiyat Teklif Formu</h1><p>Aracınızın kasa kodunu ve hedeflediğiniz jant modelini paylaşın; bijon, ofset ve kaliper uyumu doğrulanmış teklifimizi hazırlayalım.</p></div></section>" +
  "<div class='container guide-main'><div class='contact-layout'>" +
    "<section class='guide-card' aria-labelledby='c1'><h2 id='c1'>JANTEEZ İletişim &amp; Destek</h2><dl>" +
      "<div class='contact-row'><span class='contact-bubble'>$IcoPhone</span><div><dt>Telefon Hattı</dt><dd><a href='tel:$($Contact.PhoneHref)'>$($Contact.Phone)</a></dd></div></div>" +
      "<div class='contact-row'><span class='contact-bubble'>$IcoWa</span><div><dt>WhatsApp Hızlı Destek</dt><dd><a href='https://wa.me/$($Contact.Wa)' target='_blank' rel='noopener'>WhatsApp Üzerinden Yazın →</a></dd></div></div>" +
      "<div class='contact-row'><span class='contact-bubble'>$IcoMail</span><div><dt>E-Posta</dt><dd><a href='mailto:$($Contact.Email)'>$($Contact.Email)</a> · <a href='mailto:$($Contact.SalesEmail)'>$($Contact.SalesEmail)</a></dd></div></div>" +
      "<div class='contact-row'><span class='contact-bubble'>$IcoGear</span><div><dt>Çalışma Saatleri</dt><dd>$($Contact.Hours -join '<br>')</dd></div></div>" +
    '</dl></section>' +
    "<section class='guide-card' aria-labelledby='c2'><h2 id='c2'>Fitment &amp; Fiyat Teklif Formu</h2><p style='margin-bottom:18px'>Araç bilgilerinizi girin; uyumlu ölçü kombinasyonlarını ve güncel takım fiyatını doğrudan size iletelim.</p>$cForm</section>" +
  '</div></div>'
$contactLd = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'ContactPage'; '@id' = "$Site$path#page"; url = "$Site$path"; name = 'JANTEEZ İletişim'; inLanguage = 'tr-TR'; mainEntity = $OrgRef; isPartOf = @{ '@id' = "$Site/#website" } }
Save $path (Layout -Path $path -Title 'İletişim & Fitment Danışmanlığı | JANTEEZ' -Desc 'JANTEEZ fitment danışmanlığı ve fiyat teklif formu. Telefon, WhatsApp ve e-posta destek kanalları.' -Css @('guide', 'form') -Body $contactBody -LdList @($contactLd, $OrgLd, (CrumbLd $crumb)) -Js @('form') -Nav $path)

# ---------------------------------------------------------------- 7) 404 & Sitemap & Yönlendirmeler
$notFoundBody = "<section class='page-hero'><div class='container'><h1>Aradığınız Sayfa Bulunamadı</h1><p>Bağlantı taşınmış veya kaldırılmış olabilir. Jant kategorilerimizi aşağıdaki bağlantılardan inceleyebilirsiniz.</p><div style='margin-top:22px;display:flex;gap:12px;flex-wrap:wrap'><a href='/' class='btn-volt'>Ana Sayfaya Dön</a><a href='/marka/' class='btn-dark-outline'>Jant Markalarını Gör</a></div></div></section>"
Save '/404.html' (Layout -Path '/404.html' -Title 'Sayfa Bulunamadı | JANTEEZ' -Desc 'Aradığınız sayfa bulunamadı.' -Body $notFoundBody -NoIndex)

$urls = $script:Written | Where-Object { $_ -notmatch '\.(html|xml)$' } | Sort-Object
$xml = "<?xml version='1.0' encoding='UTF-8'?>`n<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>`n" + (($urls | ForEach-Object { "<url><loc>$Site$_</loc><lastmod>$Today</lastmod></url>" }) -join "`n") + "`n</urlset>`n"
Save '/sitemap.xml' $xml

$redir = [ordered]@{
  '/anasayfa' = '/'; '/index.html' = '/'; '/tum-jantlar' = '/kategori/tum-jantlar/'; '/urunler' = '/marka/'; '/urunler.html' = '/marka/'
  '/urun' = '/marka/'; '/urun.html' = '/marka/'; '/jant' = '/marka/'; '/manifesto' = '/hakkimizda/'; '/hakkimizda.html' = '/hakkimizda/'
  '/blog' = '/rehber/'; '/blog.html' = '/rehber/'; '/iletisim.html' = '/iletisim/'; '/odeme' = '/'; '/odeme.html' = '/'; '/koleksiyon' = '/kategori/'
}
foreach ($k in $Techs.Keys) { $redir["/koleksiyon/$($Techs[$k].Slug)"] = "/kategori/$($Techs[$k].Slug)/" }
foreach ($k in $Brands.Keys) { $redir["/jant/$($Brands[$k].Slug)"] = "/marka/$($Brands[$k].Slug)-jant/" }
$catBrandSeen = @{}
foreach ($w in $Wheels) {
  $cbKey = "/kategori/$($w.TechSlug)/$($w.BrandSlug)"
  if (-not $catBrandSeen.ContainsKey($cbKey)) {
    $catBrandSeen[$cbKey] = $true
    $redir[$cbKey] = "/marka/$($w.BrandSlug)-jant/"
  }
  $redir[$w.OldUrl.TrimEnd('/')] = $w.Url
  $redir["/jant/$($w.FlatSlug)"] = $w.Url
  $redir[$w.PrevUrl] = $w.Url
}
[IO.File]::WriteAllText((Join-Path $Root 'build\redirects.json'), (ConvertTo-Json -InputObject $redir -Depth 3), $Utf8)

"Üretilen sayfa: $($script:Written.Count) | Ürün: $($Wheels.Count) | Rehber: $($Guides.Count)"
