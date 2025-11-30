from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal

# -------------------------------------------------------
# CATEGORÍA
# -------------------------------------------------------
class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    descripcion = models.TextField(blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categorías"

    def __str__(self):
        return self.nombre


# -------------------------------------------------------
# CUPÓN
# -------------------------------------------------------
class Cupon(models.Model):
    codigo = models.CharField(max_length=20, unique=True)
    # Ejemplo: 10.00 para un 10%
    descuento = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(100)])
    activo = models.BooleanField(default=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    def aplicar_descuento(self, subtotal):
        if not self.activo:
            return subtotal
        # Cálculo: subtotal - (subtotal * descuento / 100)
        return subtotal - (subtotal * (self.descuento / Decimal("100")))

    def __str__(self):
        return self.codigo


# -------------------------------------------------------
# PRODUCTO
# -------------------------------------------------------
class Producto(models.Model):
    categoria = models.ForeignKey(Categoria, on_delete=models.CASCADE, related_name="productos")
    nombre = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, null=True, blank=True)
    descripcion = models.TextField()
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    en_oferta = models.BooleanField(default=False)
    precio_oferta = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    stock = models.PositiveIntegerField(default=0)
    popularidad = models.IntegerField(default=0)
    destacado = models.BooleanField(default=False)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    @property
    def precio_actual(self):
        if self.en_oferta and self.precio_oferta:
            return self.precio_oferta
        return self.precio

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.nombre)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nombre


# -------------------------------------------------------
# IMÁGENES DEL PRODUCTO
# -------------------------------------------------------
class ImagenProducto(models.Model):
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name="imagenes")
    imagen = models.ImageField(upload_to="productos/")
    alt = models.CharField(max_length=200, blank=True)
    es_principal = models.BooleanField(default=False)

    def __str__(self):
        return f"Imagen de {self.producto.nombre}"


# -------------------------------------------------------
# CARRITO
# -------------------------------------------------------
class Cart(models.Model):
    # usuario será null para usuarios anónimos
    usuario = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL) 
    # session_key es necesario para anónimos
    session_key = models.CharField(max_length=100, unique=True, null=True, blank=True) 
    cupon = models.ForeignKey(Cupon, null=True, blank=True, on_delete=models.SET_NULL)

    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    def get_subtotal(self):
        # Suma los subtotales de todos los ítems
        return sum((item.cantidad * item.precio_unitario for item in self.items.all()), Decimal("0"))

    def get_total(self):
        subtotal = self.get_subtotal()
        if self.cupon:
            return self.cupon.aplicar_descuento(subtotal)
        return subtotal

    def __str__(self):
        return f"Carrito {self.id} ({self.usuario.username if self.usuario else 'Anónimo'})"


# -------------------------------------------------------
# ÍTEM DEL CARRITO
# -------------------------------------------------------
class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.PositiveIntegerField(default=1)
    # Precio fijo al momento de añadir (importante para evitar cambios)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2) 
    agregado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Un producto solo puede estar una vez en el mismo carrito
        unique_together = ('cart', 'producto') 

    def __str__(self):
        return f"{self.producto.nombre} x {self.cantidad} en Carrito {self.cart.id}"


# -------------------------------------------------------
# PEDIDO
# -------------------------------------------------------
class Pedido(models.Model):
    usuario = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)
    nombre_cliente = models.CharField(max_length=150)
    correo_cliente = models.EmailField()
    direccion_envio = models.CharField(max_length=300)
    # Estados: pendiente, pagado, enviado, entregado, cancelado
    estado = models.CharField(max_length=20, default="pendiente") 
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    id_transaccion = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"Pedido {self.id} - {self.nombre_cliente}"


# -------------------------------------------------------
# ÍTEM DEL PEDIDO
# -------------------------------------------------------
class PedidoItem(models.Model):
    pedido = models.ForeignKey(Pedido, related_name="items", on_delete=models.CASCADE)
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.PositiveIntegerField()
    # Precio unitario al momento del checkout
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2) 

    def __str__(self):
        return f"{self.producto.nombre} x {self.cantidad} en Pedido {self.pedido.id}"


# -------------------------------------------------------
# TICKET DE SOPORTE
# -------------------------------------------------------
class TicketSoporte(models.Model):
    usuario = models.ForeignKey(User, null=True, on_delete=models.SET_NULL)
    asunto = models.CharField(max_length=200)
    mensaje = models.TextField()
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Ticket {self.id} - {self.asunto}"