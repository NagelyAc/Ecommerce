# backend/tienda/carrito.py
from .models import Cart, CartItem, Pedido, PedidoItem
from django.db import transaction

def get_or_create_cart(request):
    """
    Obtiene el carrito activo asociado al usuario o la clave de sesión. 
    Maneja la fusión de carritos si un usuario anónimo se loguea.
    """
    
    # Aseguramos que la sesión exista para anónimos
    if not request.session.session_key:
        request.session.create()
    session_key = request.session.session_key
    
    # 1. Usuario Autenticado
    if request.user.is_authenticated:
        # Crea/Obtiene el carrito del usuario
        user_cart, created = Cart.objects.get_or_create(usuario=request.user)
        
        # Verifica si hay un carrito anónimo pendiente (por si se logueó recién)
        session_cart = Cart.objects.filter(session_key=session_key, usuario__isnull=True).first()
        
        # Fusión de carritos
        if session_cart and session_cart.id != user_cart.id:
            for item in session_cart.items.all():
                existing_item = user_cart.items.filter(producto=item.producto).first()
                if existing_item:
                    # Suma la cantidad si ya existe
                    existing_item.cantidad += item.cantidad
                    existing_item.save()
                else:
                    # Mueve el ítem al carrito del usuario
                    item.cart = user_cart
                    item.save()
            
            # Copia el cupón si no lo tenía
            if session_cart.cupon and not user_cart.cupon:
                user_cart.cupon = session_cart.cupon
                user_cart.save()
            
            session_cart.delete() # Elimina el carrito anónimo
        
        return user_cart

    # 2. Usuario Anónimo
    else:
        # Crea/Obtiene el carrito por clave de sesión
        cart, created = Cart.objects.get_or_create(session_key=session_key, defaults={'usuario': None})
        return cart

@transaction.atomic
def create_order_from_cart(cart, data):
    """
    Proceso de Checkout:
    1. Crea el Pedido.
    2. Crea los PedidoItems a partir de CartItems.
    3. Reduce el stock de los Productos.
    4. Vacía el carrito.
    """
    
    # 1. Crea el Pedido
    pedido = Pedido.objects.create(
        usuario=cart.usuario,
        nombre_cliente=data.get('nombre_cliente', cart.usuario.get_full_name() if cart.usuario else 'Anónimo'),
        correo_cliente=data.get('correo_cliente', cart.usuario.email if cart.usuario else 'sin_correo@temp.com'),
        direccion_envio=data['direccion_envio'],
        total=cart.get_total(),
        estado="pendiente"
    )
    
    # 2. Crea PedidoItems y 3. Reduce el Stock
    for cart_item in cart.items.select_related('producto'):
        producto = cart_item.producto
        
        # Validación final de stock (por si cambió desde que se agregó al carrito)
        if producto.stock < cart_item.cantidad:
            raise Exception(f"Stock insuficiente para {producto.nombre}. Solo quedan {producto.stock} unidades.")

        PedidoItem.objects.create(
            pedido=pedido,
            producto=producto,
            cantidad=cart_item.cantidad,
            precio_unitario=cart_item.precio_unitario # Precio fijo del carrito
        )
        
        # Reduce el stock (Requisito: Que se reduzca al comprar)
        producto.stock -= cart_item.cantidad
        producto.save()
        
    # 4. Vacía el carrito
    cart.items.all().delete()
    cart.cupon = None
    cart.save()
    
    return pedido