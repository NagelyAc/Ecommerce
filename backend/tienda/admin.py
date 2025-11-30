# backend/tienda/admin.py

from django.contrib import admin
from .models import (
    Categoria, Cupon, Producto, ImagenProducto,
    Cart, CartItem, Pedido, PedidoItem, TicketSoporte
)

# -----------------
# INLINE (Para modelos relacionados)
# -----------------

class ImagenProductoInline(admin.TabularInline):
    """Permite añadir imágenes directamente al crear/editar un Producto."""
    model = ImagenProducto
    extra = 1 # Número de formularios vacíos para añadir

class CartItemInline(admin.TabularInline):
    """Permite ver los ítems dentro de un Carrito."""
    model = CartItem
    readonly_fields = ('producto', 'cantidad', 'precio_unitario')
    can_delete = False
    extra = 0

class PedidoItemInline(admin.TabularInline):
    """Permite ver los ítems dentro de un Pedido."""
    model = PedidoItem
    readonly_fields = ('producto', 'cantidad', 'precio_unitario')
    can_delete = False
    extra = 0


# -----------------
# MODEL ADMINS
# -----------------

@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'slug', 'creado_en')
    prepopulated_fields = {'slug': ('nombre',)} # Autocompleta el slug

@admin.register(Cupon)
class CuponAdmin(admin.ModelAdmin):
    list_display = ('codigo', 'descuento', 'activo', 'creado_en')
    list_filter = ('activo', 'creado_en')
    search_fields = ('codigo',)

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = (
        'nombre', 'categoria', 'stock', 'precio', 
        'en_oferta', 'popularidad', 'destacado'
    )
    list_filter = ('categoria', 'en_oferta', 'destacado')
    search_fields = ('nombre', 'descripcion')
    list_editable = ('stock', 'en_oferta', 'destacado')
    prepopulated_fields = {'slug': ('nombre',)}
    inlines = [ImagenProductoInline] # Añade las imágenes al formulario del producto

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('id', 'usuario', 'session_key', 'cupon', 'get_total_display', 'actualizado_en')
    list_filter = ('creado_en', 'actualizado_en', 'cupon')
    search_fields = ('usuario__username', 'session_key')
    inlines = [CartItemInline]
    
    # Método para mostrar el total calculado
    def get_total_display(self, obj):
        return f"{obj.get_total()} $ "
    get_total_display.short_description = "Total Carrito"


@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre_cliente', 'correo_cliente', 'estado', 'total', 'fecha_creacion')
    list_filter = ('estado', 'fecha_creacion')
    search_fields = ('nombre_cliente', 'correo_cliente', 'id_transaccion')
    inlines = [PedidoItemInline]
    readonly_fields = ('total', 'fecha_creacion', 'usuario') # No se deben editar una vez creados


@admin.register(TicketSoporte)
class TicketSoporteAdmin(admin.ModelAdmin):
    list_display = ('asunto', 'usuario', 'creado_en')
    list_filter = ('creado_en', 'usuario')
    search_fields = ('asunto', 'mensaje')


# Nota: ImagenProducto y PedidoItem NO necesitan registro directo si solo se usan como Inlines