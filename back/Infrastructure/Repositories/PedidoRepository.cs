using Back.Application.Interfaces;
using Back.Domain.Entities;
using Back.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Repositories;

public sealed class PedidoRepository(AppDbContext context) : IPedidoRepository
{
    public async Task<IReadOnlyList<Pedido>> ObtenerTodosAsync(
        CancellationToken cancellationToken) =>
        await context.Pedidos
            .AsNoTracking()
            .OrderByDescending(x => x.Fecha)
            .ToListAsync(cancellationToken);

    public Task<Pedido?> ObtenerPorIdAsync(int id, CancellationToken cancellationToken) =>
        context.Pedidos.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public Task<bool> ExisteNumeroAsync(
        string numeroPedido,
        int? excluirId,
        CancellationToken cancellationToken) =>
        context.Pedidos
            .IgnoreQueryFilters()
            .AnyAsync(
                x => x.NumeroPedido == numeroPedido &&
                     (!excluirId.HasValue || x.Id != excluirId.Value),
                cancellationToken);

    public async Task AgregarAsync(Pedido pedido, CancellationToken cancellationToken) =>
        await context.Pedidos.AddAsync(pedido, cancellationToken);

    public async Task GuardarCambiosAsync(CancellationToken cancellationToken) =>
        await context.SaveChangesAsync(cancellationToken);
}
