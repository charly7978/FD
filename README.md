# AutoOportunidades - Sistema Inteligente de Búsqueda de Vehículos

Sistema avanzado de detección automática de oportunidades de compra de vehículos usados en Argentina.

## Características Principales

### 1. Detección Inteligente de Oportunidades
- Algoritmo automático que calcula un **Score de Oportunidad (0-100)** para cada vehículo
- Compara precios contra base de datos de mercado actualizada
- Detecta descuentos significativos (>15%) automáticamente
- Considera múltiples factores: precio, kilometraje, estado, año

### 2. Base de Datos Completa
- Catálogo de marcas y modelos del parque automotor argentino
- Precios de mercado históricos por modelo, año y estado
- Sistema de actualización automática de publicaciones
- Seguimiento de tendencias de precios

### 3. Sistema de Notificaciones en Tiempo Real
- Notificaciones instantáneas cuando aparece una nueva oportunidad
- Suscripción a cambios en la base de datos vía Supabase Realtime
- Alertas del navegador cuando se detectan vehículos baratos

### 4. Filtros Avanzados
- Búsqueda por marca, modelo, año, precio, kilometraje
- Filtro por score mínimo de oportunidad
- Vista exclusiva de oportunidades detectadas
- Búsqueda de texto completo

### 5. Análisis de Mercado
- Cálculo automático de descuento vs precio promedio
- Estadísticas en tiempo real (total publicaciones, oportunidades, descuento promedio)
- Visualización de métricas clave

## Algoritmo de Detección

El sistema calcula el **opportunity_score** basado en:

1. **Descuento (60% del score)**: Diferencia entre precio de mercado y precio publicado
2. **Kilometraje (20% del score)**:
   - <50,000 km = 20 puntos
   - 50,000-100,000 km = 15 puntos
   - 100,000-150,000 km = 10 puntos
   - 150,000-200,000 km = 5 puntos
3. **Estado (20% del score)**:
   - Excelente = 20 puntos
   - Muy Bueno = 15 puntos
   - Bueno = 10 puntos
   - Regular = 5 puntos

**Criterio de Oportunidad**: Score >60 O Descuento >15%

## Tecnologías Utilizadas

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Base de Datos**: Supabase (PostgreSQL)
- **Backend**: Supabase Edge Functions (Deno)
- **Notificaciones**: Supabase Realtime + Browser Notifications API
- **Iconos**: Lucide React

## Estructura de la Base de Datos

### Tablas:
1. **vehicle_models**: Catálogo de marcas y modelos
2. **market_prices**: Precios históricos del mercado
3. **listings**: Publicaciones de vehículos en venta
4. **user_alerts**: Alertas configuradas por usuarios
5. **notifications**: Notificaciones generadas

### Funciones Automáticas:
- `calculate_opportunity_score()`: Trigger que calcula automáticamente el score cuando se inserta/actualiza una publicación

## Próximas Funcionalidades

- Integración con APIs de MercadoLibre, OLX, AutoPista
- Sistema de alertas personalizadas por usuario
- Histórico de precios con gráficos
- Comparación entre múltiples vehículos
- Exportación de reportes en PDF
- Machine Learning para predicción de precios
- Análisis de depreciación por modelo
- Recomendaciones personalizadas

## Cómo Funciona

1. La aplicación mantiene una base de datos actualizada con precios promedio del mercado
2. Cuando se agrega una nueva publicación, el sistema automáticamente:
   - Busca el precio de mercado correspondiente
   - Calcula el descuento porcentual
   - Evalúa kilometraje y estado
   - Asigna un score de oportunidad (0-100)
   - Marca como oportunidad si cumple criterios
3. Los usuarios reciben notificaciones instantáneas de nuevas oportunidades
4. La interfaz permite filtrar y buscar según preferencias

## Datos de Ejemplo

La aplicación incluye datos de ejemplo de:
- 24 modelos populares en Argentina (Toyota, Chevrolet, Ford, VW, Renault, etc.)
- Precios de mercado de referencia para múltiples años
- Publicaciones de demostración con oportunidades reales detectadas

## Despliegue

El proyecto está listo para producción:
- Base de datos configurada con Row Level Security (RLS)
- Edge Function desplegada para actualización automática
- Build optimizado con Vite
- Sistema de notificaciones funcional
