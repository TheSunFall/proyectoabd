(proyecto para el curso de Administración de Base de Datos)

# Instalación

1. Clonar o descargar el repositorio
2. Ejecutar `pnpm install`
3. Ejecutar el archivo main.sql

Notas: 

* Puede ser necesario cambiar "localhost" por la dirección IP de la computadora. 
* Si no está utilizando Oracle Express, reemplazar `XEPDB1` por el nombre de su contenedor (p.ej. `PRBORCL`)

4. En el directorio raíz, crear un archivo ".env.local" y colocar los siguientes contenidos:

```conf
ORACLE_USER=ecowild_app
ORACLE_PASSWORD=app
ORACLE_CONNECT_STRING=localhost/XEPDB1
```

5. Ejecutar y abrir la dirección indicada.