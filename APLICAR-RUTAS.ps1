$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$p = Join-Path $PSScriptRoot 'frontend/src/components/ListUsers.js'
if (!(Test-Path -LiteralPath $p)) { throw 'Extrae el parche dentro de SMARTBUS-FINAL.' }
$s = [IO.File]::ReadAllText($p)
$old = 'http://localhost:80/api_2/recomendar-ruta'
$new = 'http://localhost:8080/api/v2/recomendar-ruta'
if (!$s.Contains($old) -and !$s.Contains($new)) { throw 'No se encontro la URL esperada. Revisa ListUsers.js.' }
if (!(Test-Path -LiteralPath "$p.bak-rutas")) { Copy-Item -LiteralPath $p -Destination "$p.bak-rutas" }
$s = $s.Replace($old,$new).Replace('http://localhost:80/api_2/paraderos','http://localhost:8080/api/v2/paraderos')
$s = $s.Replace('console.error("Error buscando recomendación:", error);','setRutasEncontradas([]); console.error("Error buscando recomendación:", error);')
$marker = '<RutaMapa ruta={rutaSeleccionada} />'
$info = @'
{rutaSeleccionada?.distancia_inicio_m != null && (
    <div className="route-options">
        <h3>{rutaSeleccionada.nombre_ruta} — {rutaSeleccionada.sentido}</h3>
        <p>Inicio: {rutaSeleccionada.distancia_inicio_m} m del recorrido. Destino: {rutaSeleccionada.distancia_destino_m} m.</p>
        <p>Distancias aproximadas en linea recta.</p>
        {!rutaSeleccionada.paraderos_confirmados && <p>Verifica los puntos de subida y bajada: son coordenadas cercanas del recorrido, no necesariamente paraderos registrados.</p>}
    </div>
)}
'@
if (!$s.Contains('rutaSeleccionada?.distancia_inicio_m') -and $s.Contains($marker)) { $s = $s.Replace($marker, $info + "`r`n" + $marker) }
[IO.File]::WriteAllText($p,$s,[Text.UTF8Encoding]::new($false))
Write-Host 'URLs de rutas y paraderos actualizadas. Copia de seguridad: ListUsers.js.bak-rutas'
