# Sistema de Gestión de Carpetas Fiscales - Base de Datos

Este directorio contiene el esquema de inicialización de la base de datos y el archivo de la base de datos SQLite lista para ser utilizada por los microservicios.

## Ubicación de SQLite
Según tu configuración, el ejecutable de SQLite se encuentra en:
`C:\sqlite\sqlite3`

## Archivos Principales
- `schema.sql`: Contiene todas las instrucciones SQL (`CREATE TABLE`) que definen la estructura de la base de datos.
- `fiscal_db.sqlite`: Es el archivo físico de la base de datos SQLite que ya fue inicializado y contiene las tablas vacías.

## ¿Cómo conectarse a la Base de Datos Manualmente?

Para abrir la base de datos desde tu terminal (PowerShell o CMD) y explorarla manualmente, navega a este directorio y ejecuta el siguiente comando:

```powershell
C:\sqlite\sqlite3 fiscal_db.sqlite
```

Una vez dentro de la interfaz interactiva de SQLite (verás el prompt `sqlite>`), puedes usar estos comandos útiles:

- `.tables` : Para listar todas las tablas creadas (`usuarios`, `carpetas`, `prestamos`, etc.).
- `.schema carpetas` : Para ver la estructura de creación de una tabla específica.
- `SELECT * FROM roles;` : Para ejecutar consultas SQL y ver los datos.
- `.mode column` y `.header on` : Para formatear mejor la salida de tus consultas.
- `.quit` o `.exit` : Para salir de la consola de SQLite.

## ¿Cómo regenerar la Base de Datos?

Si agregas nuevas tablas o modificas el archivo `schema.sql`, puedes ejecutar ese archivo contra tu base de datos para aplicar los cambios usando este comando:

```powershell
C:\sqlite\sqlite3 fiscal_db.sqlite ".read schema.sql"
```
*(Nota: ten en cuenta que volver a leer el archivo no eliminará las tablas existentes a menos que agregues instrucciones `DROP TABLE` al inicio de tu `schema.sql`)*.
