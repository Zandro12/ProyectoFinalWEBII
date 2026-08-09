# services

Capa de servicio centralizada para todo el consumo del REST API
(doscarasapi): httpClient base con manejo de headers/Authorization y errores
HTTP (400/401/403/404/409/422/500), y un servicio por dominio (AuthService,
ViewsService, CategoriesService, etc.). Ningún componente llama a
fetch/axios directamente; siempre pasa por acá.
