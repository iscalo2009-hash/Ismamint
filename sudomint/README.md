# Sudomint

La compilación oficial de ISMAMINT aplica `integration.patch.gz` al ZIP base de Android antes de ejecutar Gradle. El parche incluye el menú Juegos, Sudomint integrado y los efectos audiovisuales. Se validó mediante la compilación de prueba v103. El ZIP base no se modifica en el repositorio; las releases contienen el proyecto compilado con el parche. Si se reemplaza el ZIP por uno que ya incorpora Sudomint, retirar el paso de parche del workflow en el mismo commit.
