USE master;
GO

IF DB_ID('RetoPedidosDb') IS NULL
BEGIN
    CREATE DATABASE RetoPedidosDb;
END;
GO

USE RetoPedidosDb;
GO

IF OBJECT_ID('dbo.Pedidos', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Pedidos (
        Id INT IDENTITY PRIMARY KEY,
        NumeroPedido VARCHAR(50) NOT NULL UNIQUE,
        Cliente VARCHAR(150) NOT NULL,
        Fecha DATETIME NOT NULL,
        Total DECIMAL(10,2) NOT NULL,
        Estado VARCHAR(50) NOT NULL,
        Eliminado BIT NOT NULL
            CONSTRAINT DF_Pedidos_Eliminado DEFAULT (0)
    );
END;
GO

IF OBJECT_ID(N'dbo.NumeroPedidoSequence', N'SO') IS NULL
BEGIN
    DECLARE @ultimoNumero BIGINT = 0;

    SELECT @ultimoNumero = MAX(TRY_CONVERT(BIGINT, SUBSTRING(NumeroPedido, 5, 50)))
    FROM dbo.Pedidos
    WHERE NumeroPedido LIKE 'PED-%';

    SET @ultimoNumero = COALESCE(@ultimoNumero, 0);

    DECLARE @crearSecuencia NVARCHAR(MAX) =
        N'CREATE SEQUENCE dbo.NumeroPedidoSequence AS BIGINT START WITH '
        + CONVERT(NVARCHAR(30), @ultimoNumero + 1)
        + N' INCREMENT BY 1;';

    EXEC sys.sp_executesql @crearSecuencia;
END;
GO
