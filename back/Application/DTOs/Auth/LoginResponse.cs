namespace Back.Application.DTOs.Auth;

public sealed record LoginResponse(
    string Token,
    int ExpiresIn,
    string TokenType = "Bearer");
