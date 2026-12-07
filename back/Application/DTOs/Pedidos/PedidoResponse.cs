namespace Back.Application.DTOs.Pedidos;

public sealed record PedidoResponse(
    int Id,
    string NumeroPedido,
    string Cliente,
    DateTime Fecha,
    decimal Total,
    string Estado);
