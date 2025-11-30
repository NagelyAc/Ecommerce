# backend/tienda/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoriaViewSet, ProductoViewSet, ImagenProductoViewSet,
    CuponViewSet, CartViewSet, CartItemViewSet,
    PedidoViewSet, TicketSoporteViewSet, UserRegistrationViewSet
)

# Crea un router y registra los ViewSets
router = DefaultRouter()
router.register('categorias', CategoriaViewSet)
router.register('productos', ProductoViewSet)
router.register('imagenes', ImagenProductoViewSet)
router.register('cupones', CuponViewSet)
router.register('carrito', CartViewSet, basename='cart')
router.register('carrito/items', CartItemViewSet, basename='cart-item')
router.register('pedidos', PedidoViewSet, basename='pedido')
router.register('tickets_soporte', TicketSoporteViewSet, basename='ticket-soporte')
router.register('usuarios', UserRegistrationViewSet, basename='user-registration')


urlpatterns = [
    # Rutas generadas por el router (e.g., /api/v1/productos/)
    path('', include(router.urls)), 
]