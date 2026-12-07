using Back.Application.DTOs.Pedidos;

namespace Back.Application.Interfaces;

public interface IPedidoService
{
    Task<IReadOnlyList<PedidoResponse>> ObtenerTodosAsync(CancellationToken cancellationToken);
    Task<PedidoResponse> ObtenerPorIdAsync(int id, CancellationToken cancellationToken);
    Task<PedidoResponse> CrearAsync(CrearPedidoRequest request, CancellationToken cancellationToken);
    Task ActualizarAsync(int id, ActualizarPedidoRequest request, CancellationToken cancellationToken);
    Task EliminarAsync(int id, CancellationToken cancellationToken);
}
