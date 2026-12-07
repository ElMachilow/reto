using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Back.Application.DTOs.Auth;
using Back.Application.Exceptions;
using Back.Application.Interfaces;
using Back.Infrastructure.Authentication;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Back.Application.Services;

public sealed class AuthService(
    IConfiguration configuration,
    IOptions<JwtOptions> jwtOptions) : IAuthService
{
    private readonly JwtOptions _jwt = jwtOptions.Value;

    public Task<LoginResponse> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var demoEmail = configuration["DemoUser:Email"]?.ToLowerInvariant();
        var demoPassword = configuration["DemoUser:Password"];

        if (email != demoEmail || request.Password != demoPassword)
        {
            throw new UnauthorizedException("Credenciales inválidas.");
        }

        var role = configuration["DemoUser:Role"] ?? "User";
        var (token, expiresIn) = GenerarToken(email, role);
        return Task.FromResult(new LoginResponse(token, expiresIn));
    }

    private (string Token, int ExpiresIn) GenerarToken(string email, string role)
    {
        var now = DateTime.UtcNow;
        var expires = now.AddMinutes(_jwt.ExpiresMinutes);
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, "demo-user"),
            new Claim(JwtRegisteredClaimNames.Email, email),
            new Claim(ClaimTypes.Role, role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key)),
            SecurityAlgorithms.HmacSha256);
        var jwt = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            notBefore: now,
            expires: expires,
            signingCredentials: credentials);

        return (
            new JwtSecurityTokenHandler().WriteToken(jwt),
            checked((int)(expires - now).TotalSeconds));
    }
}
