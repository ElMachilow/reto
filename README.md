# OrderFlow — Gestión de pedidos

Aplicación SPA para iniciar sesión y administrar pedidos. El frontend usa React y Vite; la API está desarrollada con ASP.NET Core .NET 9, Entity Framework Core y SQL Server.

## Requisitos

- Windows con PowerShell (los comandos de este documento usan PowerShell).
- [.NET SDK 9](https://dotnet.microsoft.com/download/dotnet/9.0).
- [Node.js LTS](https://nodejs.org/) y npm.
- SQL Server (por ejemplo, SQL Server Express) y SQL Server Management Studio (SSMS) para ejecutar los scripts.

## Preparar la base de datos

1. Inicia el servicio de SQL Server.
2. Abre `database/01-create-database.sql` en SSMS, conéctate a la instancia correspondiente y ejecuta el script.
3. El script crea `RetoPedidosDb`, la tabla `dbo.Pedidos` y la secuencia `dbo.NumeroPedidoSequence`. Si la tabla ya contiene pedidos y aún no existe la secuencia, la inicia después del mayor número `PED-###`.

El número de pedido lo genera SQL Server mediante esa secuencia. No vuelvas a ejecutar `database/02-setup-pedido-sequence.sql` sobre una secuencia que ya está en uso: ese script la reinicia desde los datos actuales y podría reutilizar números que ya fueron asignados y eliminados físicamente.

### Configurar la conexión de desarrollo

Edita `back/appsettings.Development.json` y cambia `ConnectionStrings:DefaultConnection` para que coincida con tu instancia. Ejemplo para SQL Server Express local:

```json
"DefaultConnection": "Server=.\\SQLEXPRESS;Database=RetoPedidosDb;Trusted_Connection=True;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=False"
```

Este archivo solo se usa en desarrollo. Para producción configura la conexión con la variable de entorno `ConnectionStrings__DefaultConnection` y no guardes contraseñas en el repositorio.

## Ejecutar en desarrollo

Abre dos terminales de PowerShell en la carpeta del proyecto.

### 1. Iniciar el back

```powershell
cd back
dotnet restore
dotnet run --launch-profile http
```

La API escucha en `http://localhost:5084`. Swagger está disponible en `http://localhost:5084/swagger` mientras el entorno sea `Development`.

La configuración de desarrollo incluye credenciales de demostración:

- Correo: `user@email.com`
- Contraseña: `123456`

**El login actual solo acepta este correo y contraseña.** No hay registro, recuperación de contraseña ni administración de usuarios; las credenciales se comparan con la cuenta de demostración configurada en el back.

No uses estas credenciales en producción. La clave JWT de desarrollo es solo para uso local y debe reemplazarse en cualquier entorno desplegado.

### 2. Iniciar el front

En la segunda terminal, desde la raíz del repositorio:

```powershell
cd front
npm install
npm run dev
```

Abre la URL que muestra Vite, normalmente `http://localhost:5173`. El proxy de desarrollo envía `/auth` y `/api` a `http://localhost:5084`. Si cambias el puerto del back, actualiza `apiTarget` en `front/vite.config.js` y reinicia Vite.

## Funciones disponibles

- Inicio de sesión con JWT Bearer.
- Listado de pedidos con búsqueda y filtros por estado y fecha.
- Creación con número `PED-###` asignado por SQL Server.
- Edición y anulación (borrado lógico) de pedidos.
- El token permanece en `sessionStorage` durante la pestaña actual; se conserva al recargar y se elimina al cerrar sesión o la pestaña.
- La vista de pedidos se carga de forma diferida.
- Los logs del back aparecen en consola y en `back/logs/app-AAAA-MM-DD.log`; se conservan hasta 30 días.

## Endpoints

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/auth/login` | Inicia sesión y devuelve el JWT. |
| `GET` | `/api/pedidos` | Lista pedidos (requiere Bearer token). |
| `GET` | `/api/pedidos/{id}` | Obtiene un pedido (requiere Bearer token). |
| `POST` | `/api/pedidos` | Crea un pedido y asigna su número (requiere Bearer token). |
| `PUT` | `/api/pedidos/{id}` | Actualiza un pedido (requiere Bearer token). |
| `DELETE` | `/api/pedidos/{id}` | Anula un pedido mediante borrado lógico (requiere Bearer token). |

Ejemplo de login:

El único usuario de demostración habilitado es `user@email.com` con contraseña `123456` (en desarrollo).

```json
{
  "email": "user@email.com",
  "password": "123456"
}
```

La respuesta incluye `token`, `expiresIn` (segundos) y `tokenType` (`Bearer`). En las rutas protegidas se envía `Authorization: Bearer <token>`.

## Verificaciones

Frontend:

```powershell
cd front
npm run build
npm run lint
```

Backend:

```powershell
cd back
dotnet build
```

## Persistencia y migraciones

EF Core está configurado con el proveedor de SQL Server y `AppDbContext`. La creación inicial del esquema se realiza con `database/01-create-database.sql`; actualmente la aplicación no ejecuta migraciones de EF Core automáticamente al iniciar.

## Configuración para producción

Antes de desplegar:

1. Crea la base y la secuencia con el script SQL, o usa el proceso de despliegue de base de datos de tu organización.
2. Configura `ConnectionStrings__DefaultConnection` y `Jwt__Key` mediante un almacén de secretos o variables protegidas. La clave JWT debe tener al menos 32 caracteres y ser distinta de la de desarrollo.
3. Configura un usuario real y reemplaza la cuenta demo. El back impide arrancar en producción si detecta el correo demo predeterminado.
4. Publica la API detrás de HTTPS y define correctamente sus URLs/orígenes permitidos para el despliegue.
5. No publiques archivos de `back/logs`; la carpeta está excluida por `back/.gitignore`.

