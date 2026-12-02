# Instalación y ejecución

1. Instala Python 3.11 de 64 bits.
2. Abre una terminal en la raíz del repositorio.
3. Crea el entorno virtual: `py -3.11 -m venv .venv`.
4. Actívalo en Windows: `.venv\\Scripts\\activate`.
5. Instala dependencias: `pip install -r requirements.txt`.
6. Inicia la aplicación: `python -m backend.app`.
7. Abre `http://127.0.0.1:5000` y permite el acceso a la cámara al comenzar un ejercicio.

Si la cámara no funciona, revisa los permisos de privacidad de Windows, cierra otras aplicaciones que la estén utilizando y confirma que estás usando la dirección local indicada.
