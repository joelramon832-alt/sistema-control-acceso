# Script para subir el proyecto a GitHub
# Ejecutar después de instalar Git

Write-Host "🚀 Iniciando proceso de subida a GitHub..." -ForegroundColor Green

# Cambiar al directorio del proyecto
Set-Location "c:\Users\joel\Documents\UPQ\Proyecto-acceso"

# Inicializar repositorio
Write-Host "📁 Inicializando repositorio Git..." -ForegroundColor Yellow
git init

# Agregar archivos
Write-Host "📦 Agregando archivos..." -ForegroundColor Yellow
git add .

# Hacer commit
Write-Host "💾 Creando commit inicial..." -ForegroundColor Yellow
git commit -m "Initial commit: Sistema de Control de Acceso con Docker"

# Cambiar a rama main
Write-Host "🌿 Cambiando a rama main..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "✅ Repositorio local creado exitosamente!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos pasos:" -ForegroundColor Cyan
Write-Host "1. Ve a https://github.com y crea un nuevo repositorio"
Write-Host "2. Copia la URL del repositorio (ej: https://github.com/tu-usuario/nombre-repo.git)"
Write-Host "3. Ejecuta los siguientes comandos:"
Write-Host ""
Write-Host "   git remote add origin TU_URL_AQUI" -ForegroundColor White
Write-Host "   git push -u origin main" -ForegroundColor White
Write-Host ""
Write-Host "¡Listo! Tu proyecto estará en GitHub 🎉" -ForegroundColor Green