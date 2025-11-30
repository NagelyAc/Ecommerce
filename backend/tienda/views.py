# backend/tienda/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from django.db import transaction
from django.contrib.auth import get_user_model
from .carrito import get_or_create_cart, create_order_from_cart
from .serializers import (
    # ... (Importar todos los Serializadores)
    CategoriaSerializer, ProductoSerializer, ImagenProductoSerializer,
    CartSerializer, CartItemSerializer, PedidoSerializer, PedidoItemSerializer,
    CuponSerializer, TicketSoporteSerializer, CheckoutSerializer,
    UserSerializer, UserRegistrationSerializer
)
from .models import (
    # ... (Importar todos los Modelos)
    Categoria, Producto, ImagenProducto,
    Cart, CartItem, Pedido, PedidoItem,
    Cupon, TicketSoporte
)


# -----------------------
# AUTENTICACIÓN Y REGISTRO (JWT)
# -----------------------
# Requisito: Creacion de usuario
class UserRegistrationViewSet(viewsets.GenericViewSet):
    permission_classes = [permissions.AllowAny]
    serializer_class = UserRegistrationSerializer

    @action(detail=False, methods=['post'])
    def register(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Crea el usuario de forma segura usando el serializer
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

# -----------------------
# CATEGORÍA
# -----------------------
class CategoriaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [permissions.AllowAny] # Público


# -----------------------
# PRODUCTO (Con Filtros y Búsqueda)
# -----------------------
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer
    permission_classes = [permissions.AllowAny]
    
    # Requisito: Filtros y Categorias (DjangoFilterBackend)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categoria__slug', 'en_oferta']
    
    # Requisito: Barra de busqueda en tiempo real
    search_fields = ['nombre', 'descripcion'] 
    
    # Requisito: Por precio nombre popularidad
    ordering_fields = ['popularidad', 'precio', 'nombre', 'creado_en']
    ordering = ['-popularidad'] 

# -----------------------
# IMÁGENES PRODUCTO
# -----------------------
class ImagenProductoViewSet(viewsets.ModelViewSet):
    queryset = ImagenProducto.objects.all()
    serializer_class = ImagenProductoSerializer
    # Permisos ajustados para un entorno real


# -----------------------
# CUPÓN
# -----------------------
class CuponViewSet(viewsets.ReadOnlyModelViewSet):
    # Los cupones se crean por el admin, solo se listan/leen aquí
    queryset = Cupon.objects.filter(activo=True) 
    serializer_class = CuponSerializer


# -----------------------
# CARRITO
# -----------------------
class CartViewSet(viewsets.GenericViewSet):
    """
    Endpoint para obtener el carrito actual y aplicar cupones.
    Ruta: /api/carrito/
    """
    serializer_class = CartSerializer
    permission_classes = [permissions.AllowAny] 

    def get_object(self):
        # Utiliza la lógica utilitaria para obtener o crear el carrito activo
        return get_or_create_cart(self.request)

    def list(self, request):
        # GET /api/carrito/ -> Retorna el carrito actual
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    # Requisito: Modo descuento
    @action(detail=False, methods=['post'])
    def apply_coupon(self, request):
        # POST /api/carrito/apply_coupon/
        codigo = request.data.get('codigo')
        if not codigo:
            return Response({"error": "Código de cupón es requerido."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            cupon = Cupon.objects.get(codigo=codigo, activo=True)
            cart = self.get_object()
            cart.cupon = cupon
            cart.save()
            # Retorna el carrito actualizado para que el frontend vea el nuevo total
            return Response(self.get_serializer(cart).data, status=status.HTTP_200_OK)
        except Cupon.DoesNotExist:
            return Response({"error": "Cupón no válido o inactivo."}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def remove_coupon(self, request):
        # POST /api/carrito/remove_coupon/
        cart = self.get_object()
        cart.cupon = None
        cart.save()
        return Response(self.get_serializer(cart).data, status=status.HTTP_200_OK)


class CartItemViewSet(viewsets.ModelViewSet):
    """
    Ruta: /api/carrito/items/
    Maneja el CRUD de los ítems en el carrito activo.
    """
    serializer_class = CartItemSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        cart = get_or_create_cart(self.request)
        return CartItem.objects.filter(cart=cart)

    def get_serializer_context(self):
        # Pasa el carrito activo al serializador para validación y creación
        context = super().get_serializer_context()
        context['cart'] = get_or_create_cart(self.request)
        return context

    def perform_create(self, serializer):
        cart = get_or_create_cart(self.request)
        # La lógica de update/create ya está en el serializador
        serializer.save(cart=cart)
    
    # PUT/PATCH también usarán get_serializer_context para validar stock
    # La validación de stock (Requisito) se encuentra en CartItemSerializer.validate

# -----------------------
# PEDIDOS (Checkout y Pasarelas de Pago)
# -----------------------
class PedidoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para listar y ver pedidos (Solo lectura para el usuario).
    """
    serializer_class = PedidoSerializer
    # Solo el propietario del pedido puede verlo
    permission_classes = [permissions.IsAuthenticated] 

    def get_queryset(self):
        # Los usuarios solo pueden ver sus propios pedidos
        return Pedido.objects.filter(usuario=self.request.user).order_by('-fecha_creacion')
    
    @action(detail=False, methods=['post'], serializer_class=CheckoutSerializer)
    @transaction.atomic
    def checkout(self, request):
        """
        POST /api/pedidos/checkout/
        Procesa el carrito, simula el pago y crea el pedido.
        """
        cart = get_or_create_cart(request)
        
        if not cart.items.exists():
            return Response({"error": "El carrito está vacío."}, status=status.HTTP_400_BAD_REQUEST)
        
        checkout_serializer = CheckoutSerializer(data=request.data)
        checkout_serializer.is_valid(raise_exception=True)
        data = checkout_serializer.validated_data

        # 1. Requisito: Pasarelas de pago si o si (Simulación)
        payment_token = data['payment_token']
        # Lógica real: llamar a Stripe/PayPal con el token
        
        # Aquí simulamos el fallo/éxito del pago. 
        # Si payment_token fuera 'FAIL', la simulación falla
        if payment_token.upper() == 'FAIL':
             return Response({"error": "El pago fue rechazado por la pasarela de pago."}, status=status.HTTP_400_BAD_REQUEST)

        # 2. Requisito: Simulación de compra y reducción de stock
        try:
            nuevo_pedido = create_order_from_cart(cart, data)
            nuevo_pedido.estado = "pagado"
            nuevo_pedido.id_transaccion = payment_token # Usamos el token como ID de transacción
            nuevo_pedido.save()
            
            serializer = PedidoSerializer(nuevo_pedido)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            # transaction.atomic asegura que el stock se revierta
            return Response({"error": f"Error en el checkout: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)

# -----------------------
# SOPORTE
# -----------------------
class TicketSoporteViewSet(viewsets.ModelViewSet):
    """
    Requisito: Área de soporte funcional
    """
    queryset = TicketSoporte.objects.all()
    serializer_class = TicketSoporteSerializer
    
    # Permite a anónimos crear un ticket, pero solo a logueados ver/editar los suyos
    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        # Usuarios solo ven sus propios tickets
        if self.request.user.is_authenticated:
            return TicketSoporte.objects.filter(usuario=self.request.user)
        return TicketSoporte.objects.none()

    def perform_create(self, serializer):
        # Asigna el usuario actual al ticket si está autenticado
        usuario = self.request.user if self.request.user.is_authenticated else None
        serializer.save(usuario=usuario)