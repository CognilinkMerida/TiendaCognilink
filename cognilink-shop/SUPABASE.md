# Configurar el catálogo de Cognilink

## 1. Crear la tabla

Abre el proyecto de Supabase, entra en **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo una vez. Esto crea `public.products`, activa Row Level Security y permite al sitio consultar solamente productos activos.

Las altas y cambios de inventario se administran desde el panel de Supabase. La clave `service_role` nunca debe incluirse en el frontend.

## 2. Cargar productos reales

En **Table Editor → products**, crea los productos de la tienda. Los campos mínimos son `name`, `slug` y `price`; completa también `category`, `brand`, `image_url` y `stock` para mostrar fichas completas.

Marca `is_featured` para destacar un artículo, `is_bestseller` para incluirlo en los más vendidos e `is_new` para novedades. Para mostrar un descuento define `compare_at_price` por encima de `price`. Usa `is_active = false` para ocultar un producto sin eliminarlo.

Las imágenes deben usar una URL pública HTTPS, por ejemplo una URL del bucket público de Storage.

## 3. Variables del frontend

El archivo `.env` en la raíz del repositorio usa `VITE_SUPABASE_URL` con la URL base del proyecto (sin `/rest/v1`) y `VITE_SUPABASE_PUBLISHABLE_KEY` con la clave pública (`sb_publishable_...`). También se admite el nombre heredado `VITE_SUPABASE_ANON_KEY`. `vite.config.ts` carga esas variables desde esa raíz y rechaza claves `sb_secret_`. Nunca pongas una clave secreta o `service_role` en una variable `VITE_`: Vite las incluye en el código del navegador. Si una clave secreta llegó a estar en el frontend, rótala en Supabase. Si ejecutas Vite localmente, hazlo desde `cognilink-shop`; en Docker Compose se pasan mediante el `env_file` existente.

El `.env.example` también muestra variables sin prefijo `VITE_` para un futuro backend (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` y `SUPABASE_JWKS_URL`). El proyecto actual aún no tiene endpoints de servidor: el contenedor ejecuta Vite. La clave secreta no se debe usar en el frontend ni añadirse hasta tener un backend que la consuma de forma privada; usa una clave secreta nueva después de rotar la anterior.

Para otras instalaciones, copia `../.env.example` como `.env` en la raíz del repositorio y reemplaza sus valores con la URL del proyecto y la clave pública (publishable/anon) desde **Project Settings → API Keys**. Reinicia Vite después de cambiar variables.

## 4. Experiencia de la tienda

La portada y el catálogo leen `products` en tiempo real. Carrito y favoritos parten vacíos y se guardan localmente en el navegador. Carga al menos un producto activo en la tabla para que aparezca en la tienda.

## 5. Panel de administración e inventario editable

Ejecuta `supabase/admin-schema.sql` después de `schema.sql`. En **Authentication → Users**, crea tu usuario con tu correo y una contraseña segura. Luego, en SQL Editor, asígnale acceso de administrador sustituyendo el correo:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'TU_CORREO'
on conflict (user_id) do nothing;
```

El script también crea como borradores los módulos ESP32-S3-WROOM-1 N16R8 (`MLV-779854723`) y ESP32-CAM OV5640 (`MLV-1026780480`). Reejecutarlo no sobrescribe los precios, costos, existencias ni vendidos que ya hayas editado.

En **Authentication → Users**, crea tu usuario con tu correo y una contraseña segura. Luego ejecuta [`supabase/grant-admin.sql`](supabase/grant-admin.sql) en SQL Editor para conceder acceso a la cuenta Cognilink configurada.

Entra en `/admin` e inicia sesión con ese usuario. RLS limita los cambios de inventario al usuario asignado. Desde el formulario puedes editar directamente vendidos, stock, costo y precio; los valores desconocidos se pueden dejar vacíos. Completa precio, costo y stock antes de marcar **Visible en la tienda**. No uses ni publiques una clave `service_role`.

También puedes registrar compras, ventas y ajustes. Esos movimientos actualizan existencias y guardan el costo y precio de la operación. Las compras actualizan el costo promedio ponderado. Para los datos que cargues manualmente desde Mercado Libre, ingresos y ganancia son estimaciones con el precio y costo actuales por el contador de unidades vendidas; no son un historial de transacciones. El checkout de la tienda todavía no está integrado con un procesador de pagos.
