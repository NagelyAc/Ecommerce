# backend/tienda/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    Categoria, Producto, ImagenProducto,
    Cart, CartItem, Pedido, PedidoItem,
    Cupon, TicketSoporte
)

# -----------------------
# USUARIO
# -----------------------
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name"]


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "email", "password", "first_name", "last_name"]

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


# -----------------------
# CATEGORÍA
# -----------------------
class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = "__all__"


# -----------------------
# IMÁGENES DEL PRODUCTO
# -----------------------
class ImagenProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImagenProducto
        fields = ["id", "imagen", "alt", "es_principal"]


# -----------------------
# PRODUCTO
# -----------------------
class ProductoSerializer(serializers.ModelSerializer):
    imagenes = ImagenProductoSerializer(many=True, read_only=True)
    precio_actual = serializers.SerializerMethodField()
    # Muestra el nombre de la categoría en lugar del ID
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True) 

    class Meta:
        model = Producto
        fields = [
            "id", "categoria", "categoria_nombre", "nombre", "slug", "descripcion",
            "precio", "en_oferta", "precio_oferta",
            "precio_actual", "stock",
            "popularidad", "destacado",
            "creado_en", "actualizado_en",
            "imagenes",
        ]

    def get_precio_actual(self, obj):
        return obj.precio_actual


# -----------------------
# CUPÓN
# -----------------------
class CuponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cupon
        fields = "__all__"


# -----------------------
# ITEM CARRITO (Con validación de stock y actualización de cantidad)
# -----------------------
class CartItemSerializer(serializers.ModelSerializer):
    producto = ProductoSerializer(read_only=True)
    producto_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = CartItem
        fields = [
            "id", "producto", "producto_id",
            "cantidad", "precio_unitario", "agregado_en"
        ]
        read_only_fields = ['precio_unitario'] # El precio se fija en la validación

    def validate(self, data):
        producto_id = data.get("producto_id")
        cantidad_nueva = data.get("cantidad", 1)
        cart = self.context.get('cart') # Obtenido desde la vista

        try:
            producto = Producto.objects.get(pk=producto_id)
        except Producto.DoesNotExist:
            raise serializers.ValidationError({"producto_id": "El producto especificado no existe."})

        existing_item = CartItem.objects.filter(cart=cart, producto=producto).first()
        cantidad_total_solicitada = cantidad_nueva
        
        # Si ya existe, ajustamos la cantidad total para la validación de stock
        if self.instance: # UPDATE (PUT/PATCH) - la cantidad_nueva es la final
            cantidad_total_solicitada = cantidad_nueva
        elif existing_item: # CREATE (POST) - sumamos a lo que ya hay
            cantidad_total_solicitada = existing_item.cantidad + cantidad_nueva

        # Requisito: Que no se pueda añadir más del límite de inventario en carrito
        if cantidad_total_solicitada > producto.stock:
            raise serializers.ValidationError({
                "cantidad": f"Solo quedan {producto.stock} unidades disponibles."
            })
        
        # Asignar el precio unitario actual del producto para fijarlo en el carrito
        data["precio_unitario"] = producto.precio_actual
        
        return data

    def create(self, validated_data):
        producto_id = validated_data.pop("producto_id")
        cantidad = validated_data.pop("cantidad")
        precio_unitario = validated_data.pop("precio_unitario")
        cart = self.context.get('cart')

        producto = Producto.objects.get(pk=producto_id)
        existing_item = CartItem.objects.filter(cart=cart, producto=producto).first()

        if existing_item:
            # Si ya existe, actualiza la cantidad y retorna el ítem actualizado
            existing_item.cantidad += cantidad
            existing_item.save()
            return existing_item

        # Si no existe, crea un nuevo CartItem
        return CartItem.objects.create(cart=cart, producto=producto, cantidad=cantidad, precio_unitario=precio_unitario)


# -----------------------
# CARRITO
# -----------------------
class CartSerializer(serializers.ModelSerializer):
    usuario = UserSerializer(read_only=True)
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    cupon_aplicado = CuponSerializer(source='cupon', read_only=True)

    class Meta:
        model = Cart
        fields = [
            "id", "usuario", "session_key", "cupon_aplicado",
            "items", "subtotal", "total",
            "creado_en", "actualizado_en",
        ]

    def get_subtotal(self, obj):
        return obj.get_subtotal()

    def get_total(self, obj):
        return obj.get_total()


# -----------------------
# ITEMS PEDIDO
# -----------------------
class PedidoItemSerializer(serializers.ModelSerializer):
    producto = ProductoSerializer(read_only=True)

    class Meta:
        model = PedidoItem
        fields = ["id", "producto", "cantidad", "precio_unitario"]


# -----------------------
# PEDIDO
# -----------------------
class PedidoSerializer(serializers.ModelSerializer):
    items = PedidoItemSerializer(many=True, read_only=True)
    usuario_info = UserSerializer(source='usuario', read_only=True)

    class Meta:
        model = Pedido
        fields = [
            "id", "usuario", "usuario_info", "nombre_cliente", "correo_cliente",
            "direccion_envio", "estado",
            "fecha_creacion", "total", "id_transaccion",
            "items",
        ]


# -----------------------
# CHECKOUT (Datos necesarios para la compra)
# -----------------------
class CheckoutSerializer(serializers.Serializer):
    nombre_cliente = serializers.CharField(required=True)
    correo_cliente = serializers.EmailField(required=True)
    direccion_envio = serializers.CharField(required=True)
    # Token o ID generado por la pasarela de pago (Stripe, PayPal, etc.)
    payment_token = serializers.CharField(required=True) 

    def validate(self, data):
        # Aquí puedes añadir validaciones para el payment_token si fuera necesario
        return data


# -----------------------
# TICKET SOPORTE
# -----------------------
class TicketSoporteSerializer(serializers.ModelSerializer):
    usuario_info = UserSerializer(source='usuario', read_only=True)

    class Meta:
        model = TicketSoporte
        fields = "__all__"
        read_only_fields = ['usuario'] # El usuario se asigna en la vista