using Back.Application.DTOs.Pedidos;
using Back.Application.Exceptions;
using Back.Application.Interfaces;
using Back.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Back.Application.Services;

public sealed class PedidoService(IPedidoRepository repository) : IPedidoService
{
    public async Task<IReadOnlyList<PedidoResponse>> ObtenerTodosAsync(
        CancellationToken cancellationToken)
    {
        var pedidos = await repository.ObtenerTodosAsync(cancellationToken);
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
        var numero = Normalizar(request.NumeroPedido);
        Validar(request.Total, numero, request.Cliente, request.Estado);

        if (await repository.ExisteNumeroAsync(numero, null, cancellationToken))
        {
            throw new ConflictException($"Ya existe el pedido '{numero}'.");
        }

        var pedido = new Pedido
        {
            NumeroPedido = numero,
            Cliente = request.Cliente.Trim(),
            Fecha = request.Fecha,
            Total = request.Total,
            Estado = request.Estado.Trim(),
            Eliminado = false
        };

        await repository.AgregarAsync(pedido, cancellationToken);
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

        if (await repository.ExisteNumeroAsync(numero, id, cancellationToken))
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
        await repository.ObtenerPorIdAsync(id, cancellationToken)
        ?? throw new NotFoundException($"No se encontró el pedido con id {id}.");

    private async Task GuardarAsync(CancellationToken cancellationToken)
    {
        try
        {
            await repository.GuardarCambiosAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
        {
            throw new ConflictException(
                "No se pudo guardar el pedido porque sus datos entran en conflicto.",
                exception);
        }
    }

    private static void Validar(decimal total, string numero, string cliente, string estado)
    {
        if (total <= 0)
        {
            throw new ArgumentException("El total debe ser mayor que cero.");
        }

        if (string.IsNullOrWhiteSpace(numero) ||
            string.IsNullOrWhiteSpace(cliente) ||
            string.IsNullOrWhiteSpace(estado))
        {
            throw new ArgumentException("Número, cliente y estado son obligatorios.");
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
