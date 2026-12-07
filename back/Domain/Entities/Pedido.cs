namespace Back.Domain.Entities;

public sealed class Pedido
{
    public int Id { get; set; }
    public required string NumeroPedido { get; set; }
    public required string Cliente { get; set; }
    public DateTime Fecha { get; set; }
    public decimal Total { get; set; }
    public required string Estado { get; set; }
    public bool Eliminado { get; set; }
}
