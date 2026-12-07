using Back.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Back.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var pedido = modelBuilder.Entity<Pedido>();

        pedido.ToTable("Pedidos");
        pedido.HasKey(x => x.Id);
        pedido.Property(x => x.Id).UseIdentityColumn();
        pedido.Property(x => x.NumeroPedido).HasMaxLength(50).IsUnicode(false).IsRequired();
        pedido.HasIndex(x => x.NumeroPedido).IsUnique();
        pedido.Property(x => x.Cliente).HasMaxLength(150).IsUnicode(false).IsRequired();
        pedido.Property(x => x.Fecha).HasColumnType("datetime").IsRequired();
        pedido.Property(x => x.Total).HasColumnType("decimal(10,2)").IsRequired();
        pedido.Property(x => x.Estado).HasMaxLength(50).IsUnicode(false).IsRequired();
        pedido.Property(x => x.Eliminado).HasDefaultValue(false).IsRequired();
        pedido.HasQueryFilter(x => !x.Eliminado);

    }
}
