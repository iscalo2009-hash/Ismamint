# Tests anuales y perfiles de Ismamint

El flujo de APK integra los cambios mediante install.py. Los perfiles comparten identidad con el chat y muestran el último resultado oficial. Sudomint conserva su progreso separado por cuenta.

- En Herramientas, Hacer test abre el taller debajo de Crear regalo. Las categorías son carpetas en una cuadrícula de dos columnas. Se pueden personalizar y mover. Cada carpeta contiene sus preguntas, con búsqueda, edición y movimiento entre carpetas. No hay un máximo fijo de preguntas o categorías; se conserva el umbral de almacenamiento del documento en Firestore.
- Enero permite preparar el año actual y el siguiente. Desde febrero solo el siguiente.
- Inicio muestra una invitación por edición y mantiene el acceso mientras el intento esté pendiente.
- Las pruebas de práctica no guardan resultados. El primer resultado oficial completo es inmutable.
- El editor guarda los borradores en el dispositivo y sincroniza con Firestore. Las ediciones futuras programadas se pueden editar hasta su apertura.
- Las reglas de annual/rules.txt son un fragmento que debe sustituir el match anual anterior dentro de las reglas actuales. Requieren member(). El archivo completo se entrega por separado.
- No incluir las respuestas privadas en GitHub ni en la APK. Crear o cargar el documento privado test_2027 en Firestore con la cuenta autora. La edición debe tener fecha de apertura del 1 de enero a las 05:00 UTC (medianoche de Colombia).
- El cliente recibe las opciones y respuestas durante el juego y calcula el resultado. No es un sistema de evaluación resistente a manipulación del cliente.

Pruebas locales de sintaxis y flujo realizadas. Verificar las reglas en el emulador y ejecutar la APK de la rama de pruebas con ambas cuentas antes de lanzar una versión pública.
