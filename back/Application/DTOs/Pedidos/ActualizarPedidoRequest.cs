using System.ComponentModel.DataAnnotations;

namespace Back.Application.DTOs.Pedidos;

public sealed class ActualizarPedidoRequest
{
    [Required, StringLength(50)]
    public string NumeroPedido { get; init; } = string.Empty;

    [Required, StringLength(150)]
    public string Cliente { get; init; } = string.Empty;

    public DateTime Fecha { get; init; }

    [Range(typeof(decimal), "0.01", "99999999.99")]
    public decimal Total { get; init; }

    [Required, StringLength(50)]
    public string Estado { get; init; } = string.Empty;
}
