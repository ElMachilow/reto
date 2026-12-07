USE RetoPedidosDb;
GO

/*
  Inicializa el consecutivo desde el mayor número existente.
  Después de instalarlo, la secuencia avanza aunque se borren pedidos.
*/
DECLARE @ultimoNumero BIGINT = 0;

SELECT @ultimoNumero = MAX(TRY_CONVERT(BIGINT, SUBSTRING(NumeroPedido, 5, 50)))
FROM dbo.Pedidos
WHERE NumeroPedido LIKE 'PED-%';

SET @ultimoNumero = COALESCE(@ultimoNumero, 0);

IF OBJECT_ID(N'dbo.NumeroPedidoSequence', N'SO') IS NULL
BEGIN
    DECLARE @sql NVARCHAR(MAX) =
        N'CREATE SEQUENCE dbo.NumeroPedidoSequence AS BIGINT START WITH '
        + CONVERT(NVARCHAR(30), @ultimoNumero + 1)
        + N' INCREMENT BY 1;';
    EXEC sys.sp_executesql @sql;
END
ELSE
BEGIN
    DECLARE @restartSql NVARCHAR(MAX) =
        N'ALTER SEQUENCE dbo.NumeroPedidoSequence RESTART WITH '
        + CONVERT(NVARCHAR(30), @ultimoNumero + 1)
        + N';';
    EXEC sys.sp_executesql @restartSql;
END;
GO
