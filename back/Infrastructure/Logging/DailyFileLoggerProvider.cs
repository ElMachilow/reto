using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;

namespace Back.Infrastructure.Logging;

public sealed class DailyFileLoggerProvider(string directory) : ILoggerProvider
{
    private readonly ConcurrentDictionary<string, DailyFileLogger> _loggers = new();

    public ILogger CreateLogger(string categoryName) =>
        _loggers.GetOrAdd(categoryName, category => new DailyFileLogger(category, directory));

    public void Dispose()
    {
        foreach (var logger in _loggers.Values)
        {
            logger.Dispose();
        }
        _loggers.Clear();
    }
}

internal sealed class DailyFileLogger(string category, string directory) : ILogger, IDisposable
{
    private static readonly object FileLock = new();
    private static readonly TimeSpan Retention = TimeSpan.FromDays(30);

    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => NullScope.Instance;

    public bool IsEnabled(LogLevel logLevel) => logLevel != LogLevel.None;

    public void Log<TState>(
        LogLevel logLevel,
        EventId eventId,
        TState state,
        Exception? exception,
        Func<TState, Exception?, string> formatter)
    {
        if (!IsEnabled(logLevel)) return;

        var now = DateTimeOffset.Now;
        var message = $"{now:yyyy-MM-dd HH:mm:ss.fff zzz} [{ShortLevel(logLevel)}] {category}: {formatter(state, exception)}";
        if (exception is not null) message += Environment.NewLine + exception;
        var path = Path.Combine(directory, $"app-{now:yyyy-MM-dd}.log");

        lock (FileLock)
        {
            File.AppendAllText(path, message + Environment.NewLine, System.Text.Encoding.UTF8);
            RemoveExpiredFiles(now);
        }
    }

    public void Dispose() { }

    private void RemoveExpiredFiles(DateTimeOffset now)
    {
        foreach (var file in Directory.EnumerateFiles(directory, "app-*.log"))
        {
            if (File.GetLastWriteTime(file) < now.Subtract(Retention).LocalDateTime)
            {
                try { File.Delete(file); }
                catch (IOException) { }
                catch (UnauthorizedAccessException) { }
            }
        }
    }

    private static string ShortLevel(LogLevel level) => level switch
    {
        LogLevel.Trace => "TRC",
        LogLevel.Debug => "DBG",
        LogLevel.Information => "INF",
        LogLevel.Warning => "WRN",
        LogLevel.Error => "ERR",
        LogLevel.Critical => "CRT",
        _ => "NON"
    };

    private sealed class NullScope : IDisposable
    {
        public static NullScope Instance { get; } = new();
        public void Dispose() { }
    }
}
