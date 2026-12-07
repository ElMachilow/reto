USE master;
GO

IF DB_ID('RetoPedidosDb') IS NULL
BEGIN
    CREATE DATABASE RetoPedidosDb;
END;
GO

USE RetoPedidosDb;
GO

CREATE TABLE Pedidos (
    Id INT IDENTITY PRIMARY KEY,
    NumeroPedido VARCHAR(50) NOT NULL UNIQUE,
    Cliente VARCHAR(150) NOT NULL,
    Fecha DATETIME NOT NULL,
    Total DECIMAL(10,2) NOT NULL,
    Estado VARCHAR(50) NOT NULL,
    Eliminado BIT NOT NULL
        CONSTRAINT DF_Pedidos_Eliminado DEFAULT (0)
);
