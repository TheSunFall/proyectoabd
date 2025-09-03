(proyecto para el curso de Administración de Base de Datos)

# Instalación

1. Clonar o descargar el repositorio
2. Ejecutar `pnpm install`
3. Para configurar la base de datos, iniciar SQLPlus desde el directorio raíz como sysdba y ejecutar:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
CREATE USER IF NOT EXISTS [nombre] IDENTIFIED BY "proyectoabd";
GRANT ALL PRIVILEGES TO [contraseña];
CONNECT [nombre]/[contraseña]@localhost:1521/XEPDB1;
@"scripts/db.sql";
```

Nota: Se puede usar cualquier nombre y contraseña siempre que no empiecen en "c++". Puede ser necesario cambiar "localhost" por la dirección IP de la computadora.

4. En el mismo directorio, crear un archivo ".env.local" y colocar los siguientes contenidos:

```toml
ORACLE_USER=[nombre]
ORACLE_PASSWORD=[contraseña]
ORACLE_CONNECT_STRING=localhost/XEPDB1
```

5. Ejecutar `npm run dev` y abrir la dirección indicada.