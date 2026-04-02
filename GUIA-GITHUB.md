# 📤 Guía para Subir el Proyecto a GitHub

## Paso 1: Instalar Git
1. Ve a https://git-scm.com/download/win
2. Descarga el instalador para Windows
3. Instala Git con las opciones por defecto
4. **Reinicia PowerShell/VS Code** después de la instalación

## Paso 2: Preparar el Repositorio Local
Ejecuta el script automático:
```powershell
.\setup-github.ps1
```

O ejecuta manualmente:
```bash
cd "c:\Users\joel\Documents\UPQ\Proyecto-acceso"
git init
git add .
git commit -m "Initial commit: Sistema de Control de Acceso con Docker"
git branch -M main
```

## Paso 3: Crear Repositorio en GitHub
1. Ve a https://github.com y haz login
2. Haz clic en "New repository" (botón verde)
3. Nombre sugerido: `sistema-control-acceso` o `Proyecto-acceso`
4. **NO marques** "Add a README file" (ya tenemos uno)
5. **NO marques** "Add .gitignore" (ya tenemos uno)
6. Haz clic en "Create repository"

## Paso 4: Conectar y Subir
1. Copia la URL de tu nuevo repositorio
2. Ejecuta estos comandos:
```bash
git remote add origin https://github.com/TU_USUARIO/NOMBRE_REPO.git
git push -u origin main
```

## ✅ Verificación
- Tu proyecto debería estar ahora en GitHub
- Todos los archivos importantes estarán versionados
- Los datos de la base de datos (`db-data/`) estarán excluidos

## 📁 Archivos Incluidos en el Repositorio
- ✅ Código fuente (backend y frontend)
- ✅ Configuración Docker
- ✅ Scripts de base de datos
- ✅ Documentación completa (README.md)
- ❌ Datos de MySQL (excluidos por seguridad)

## 🔧 Comandos Útiles Después
```bash
# Ver estado
git status

# Ver commits
git log --oneline

# Crear nueva rama
git checkout -b feature/nueva-funcionalidad

# Actualizar desde GitHub
git pull origin main
```