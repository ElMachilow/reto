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
