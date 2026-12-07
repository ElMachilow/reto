using Back.Domain.Entities;

namespace Back.Application.Interfaces;

public interface IPedidoRepository
{
    Task<IReadOnlyList<Pedido>> ObtenerTodosAsync(CancellationToken cancellationToken);
    Task<Pedido?> ObtenerPorIdAsync(int id, CancellationToken cancellationToken);
    Task<bool> ExisteNumeroAsync(string numeroPedido, int? excluirId, CancellationToken cancellationToken);
    Task AgregarAsync(Pedido pedido, CancellationToken cancellationToken);
    Task GuardarCambiosAsync(CancellationToken cancellationToken);
}
