(proyecto para el curso de Administración de Base de Datos)

# Instalación

1. Clonar o descargar el repositorio
2. Ejecutar `pnpm install`
3. Para configurar la base de datos, iniciar SQLPlus desde el directorio raíz como sysdba y ejecutar:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
CREATE TABLESPACE DB_ECOWILD 
    DATAFILE 'DB_ECOWILD.DBF'
    SIZE 50m AUTOEXTEND ON NEXT 10m MAXSIZE 200m
    EXTENT MANAGEMENT LOCAL
    SEGMENT SPACE MANAGEMENT MANUAL
    LOGGING;
CREATE TEMPORARY TABLESPACE DB_ECOWILD_TEMP
    TEMPFILE 'DB_ECOWILD_TEMP.DBF'
    SIZE 50m
    EXTENT MANAGEMENT LOCAL;
CREATE USER [nombre] IDENTIFIED BY [contraseña] DEFAULT TABLESPACE DB_ECOWILD TEMPORARY TABLESPACE DB_ECOWILD_TEMP;
GRANT ALL PRIVILEGES TO [nombre];
CONNECT [nombre]/[contraseña]@localhost:1521/XEPDB1;
@"scripts/db.sql";
```

Notas: 

* Se puede usar cualquier nombre y contraseña siempre que no empiecen en "c++". 
* Puede ser necesario cambiar "localhost" por la dirección IP de la computadora. 
* Si no está utilizando Oracle Express, reemplazar `XEPDB1` por el nombre de su contenedor (p.ej. `PRBORCL`)

4. En el mismo directorio, crear un archivo ".env.local" y colocar los siguientes contenidos:

```conf
ORACLE_USER=[nombre]
ORACLE_PASSWORD=[contraseña]
ORACLE_CONNECT_STRING=localhost/XEPDB1
```

5. Ejecutar y abrir la dirección indicada.