# Colaboración

## Abrir el proyecto

Con Git instalado, ejecutar:

```sh
git clone https://github.com/Trazendente/ndq-web.git
cd ndq-web
```

Abrir esa carpeta en Visual Studio Code. Cindy usa `git switch cindy` y Steven usa `git switch steven`.

## Trabajo diario

Actualizar la rama con `git pull --ff-only`, editar, revisar `git diff`, guardar un commit y hacer push a la rama personal. No subir credenciales, bases de datos, archivos de configuración privados ni copias completas de WordPress.

Integrar mediante pull requests hacia `main`. Después, incorporar los cambios de `main` a cada rama personal. Coordinarse antes de editar la misma plantilla JSON: Git puede detectar diferencias de texto, pero hay que revisar el resultado visual en Elementor.

## WordPress y Git

Los cambios del editor se guardan en la base de datos de WordPress. No aparecen automáticamente en GitHub: exportar la plantilla modificada y actualizar su archivo en la rama correspondiente. Registrar la versión de Elementor usada para cada entrega.
