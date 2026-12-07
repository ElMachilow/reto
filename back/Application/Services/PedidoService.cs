using Back.Application.DTOs.Pedidos;
using Back.Application.Exceptions;
using Back.Application.Interfaces;
using Back.Domain.Entities;
using Back.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Back.Application.Services;

public sealed class PedidoService(AppDbContext context) : IPedidoService
{
    public async Task<IReadOnlyList<PedidoResponse>> ObtenerTodosAsync(
        CancellationToken cancellationToken)
    {
        var pedidos = await context.Pedidos
            .AsNoTracking()
            .OrderByDescending(x => x.Fecha)
            .ToListAsync(cancellationToken);
        return pedidos.Select(Mapear).ToList();
    }

    public async Task<PedidoResponse> ObtenerPorIdAsync(
        int id,
        CancellationToken cancellationToken)
    {
        var pedido = await ObtenerEntidadAsync(id, cancellationToken);
        return Mapear(pedido);
    }

    public async Task<PedidoResponse> CrearAsync(
        CrearPedidoRequest request,
        CancellationToken cancellationToken)
    {
        Validar(request.Total, request.Cliente, request.Estado);

        var pedido = new Pedido
        {
            NumeroPedido = await GenerarNumeroAsync(cancellationToken),
            Cliente = request.Cliente.Trim(),
            Fecha = request.Fecha,
            Total = request.Total,
            Estado = request.Estado.Trim(),
            Eliminado = false
        };

        context.Pedidos.Add(pedido);
        await GuardarAsync(cancellationToken);

        return Mapear(pedido);
    }

    public async Task ActualizarAsync(
        int id,
        ActualizarPedidoRequest request,
        CancellationToken cancellationToken)
    {
        var pedido = await ObtenerEntidadAsync(id, cancellationToken);
        var numero = Normalizar(request.NumeroPedido);
        Validar(request.Total, numero, request.Cliente, request.Estado);

        if (await ExisteNumeroAsync(numero, id, cancellationToken))
        {
            throw new ConflictException($"Ya existe el pedido '{numero}'.");
        }

        pedido.NumeroPedido = numero;
        pedido.Cliente = request.Cliente.Trim();
        pedido.Fecha = request.Fecha;
        pedido.Total = request.Total;
        pedido.Estado = request.Estado.Trim();

        await GuardarAsync(cancellationToken);
    }

    public async Task EliminarAsync(int id, CancellationToken cancellationToken)
    {
        var pedido = await ObtenerEntidadAsync(id, cancellationToken);
        pedido.Eliminado = true;
        await GuardarAsync(cancellationToken);
    }

    private async Task<Pedido> ObtenerEntidadAsync(int id, CancellationToken cancellationToken) =>
        await context.Pedidos.FirstOrDefaultAsync(x => x.Id == id, cancellationToken)
        ?? throw new NotFoundException($"No se encontró el pedido con id {id}.");

    private Task<bool> ExisteNumeroAsync(
        string numeroPedido,
        int? excluirId,
        CancellationToken cancellationToken) =>
        context.Pedidos
            .IgnoreQueryFilters()
            .AnyAsync(
                x => x.NumeroPedido == numeroPedido &&
                     (!excluirId.HasValue || x.Id != excluirId.Value),
                cancellationToken);

    private async Task<string> GenerarNumeroAsync(CancellationToken cancellationToken)
    {
        var numeros = await context.Pedidos
            .IgnoreQueryFilters()
            .Where(x => x.NumeroPedido.StartsWith("PED-"))
            .Select(x => x.NumeroPedido)
            .ToListAsync(cancellationToken);

        var siguiente = numeros
            .Where(numero => numero.Length > 4)
            .Select(numero => int.TryParse(numero.AsSpan(4), out var valor) ? valor : 0)
            .DefaultIfEmpty(0)
            .Max() + 1;

        return $"PED-{siguiente:D3}";
    }

    private async Task GuardarAsync(CancellationToken cancellationToken)
    {
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
        {
            throw new ConflictException(
                "No se pudo guardar el pedido porque sus datos entran en conflicto.",
                exception);
        }
    }

    private static void Validar(decimal total, string cliente, string estado)
    {
        if (total <= 0)
        {
            throw new ArgumentException("El total debe ser mayor que cero.");
        }

        if (string.IsNullOrWhiteSpace(cliente) ||
            string.IsNullOrWhiteSpace(estado))
        {
            throw new ArgumentException("Cliente y estado son obligatorios.");
        }
    }

    private static string Normalizar(string numeroPedido) =>
        numeroPedido.Trim().ToUpperInvariant();

    private static PedidoResponse Mapear(Pedido pedido) =>
        new(
            pedido.Id,
            pedido.NumeroPedido,
            pedido.Cliente,
            pedido.Fecha,
            pedido.Total,
            pedido.Estado);
}
