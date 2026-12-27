import 'package:flutter/material.dart';
import 'auth_controller.dart';

class AuthGateScreen extends StatefulWidget {
  const AuthGateScreen({super.key, required this.controller});

  final AuthController controller;

  @override
  State<AuthGateScreen> createState() => _AuthGateScreenState();
}

class _AuthGateScreenState extends State<AuthGateScreen> {
  @override
  void initState() {
    super.initState();
    widget.controller.restoreSession();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return AnimatedBuilder(
      animation: widget.controller,
      builder: (context, _) {
        final c = widget.controller;
        return Scaffold(
          body: Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: isDark
                    ? const [
                  Color(0xFF0E1014),
                  Color(0xFF15181E),
                  Color(0xFF0B0D10),
                ]
                    : const [
                  Color(0xFFEFF3FA),
                  Color(0xFFF7F7FA),
                  Color(0xFFECEEF5),
                ],
              ),
            ),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: c.status == AuthStatus.authenticated
                    ? _ProfileSheet(controller: c)
                    : _AuthCard(controller: c),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _AuthCard extends StatefulWidget {
  const _AuthCard({required this.controller});

  final AuthController controller;

  @override
  State<_AuthCard> createState() => _AuthCardState();
}

class _AuthCardState extends State<_AuthCard> {
  bool _isRegister = false;
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _onSubmit() async {
    await widget.controller.submit(
      isRegister: _isRegister,
      email: _emailController.text,
      password: _passwordController.text,
    );
  }

  @override
  Widget build(BuildContext context) {
    final busy = widget.controller.status == AuthStatus.loading;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return _MacWindowCard(
      title: _isRegister ? 'Register an Account' : 'Sign In',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SegmentedButton<bool>(
            segments: const [
              ButtonSegment(value: false, label: Text('Sign In')),
              ButtonSegment(value: true, label: Text('Register')),
            ],
            selected: {_isRegister},
            onSelectionChanged: busy
                ? null
                : (values) => setState(() => _isRegister = values.first),
          ),
          const SizedBox(height: 18),
          TextField(
            controller: _emailController,
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(labelText: 'Email'),
            onSubmitted: (_) => busy ? null : _onSubmit(),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _passwordController,
            obscureText: true,
            decoration: InputDecoration(
              labelText: 'Password',
              helperText: _isRegister ? 'At least 8 characters' : null,
            ),
            onSubmitted: (_) => busy ? null : _onSubmit(),
          ),
          if (widget.controller.error != null) ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: isDark
                    ? const Color(0x33FF453A)
                    : const Color(0x18FF3B30),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(
                  color: isDark
                      ? const Color(0x66FF453A)
                      : const Color(0x33FF3B30),
                ),
              ),
              child: Text(
                widget.controller.error!,
                style: TextStyle(
                  color: isDark
                      ? const Color(0xFFFF6961)
                      : const Color(0xFFD70015),
                  fontSize: 13,
                ),
              ),
            ),
          ],
          const SizedBox(height: 18),
          FilledButton(
            onPressed: busy ? null : _onSubmit,
            style: FilledButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 12),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: busy
                ? const SizedBox(
              width: 18,
              height: 18,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                color: Colors.white,
              ),
            )
                : Text(_isRegister ? 'Create Account' : 'Continue'),
          ),
        ],
      ),
    );
  }
}

class _ProfileSheet extends StatelessWidget {
  const _ProfileSheet({required this.controller});

  final AuthController controller;

  @override
  Widget build(BuildContext context) {
    final user = controller.user ?? const {};
    final busy = controller.status == AuthStatus.loading;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final accent = theme.colorScheme.primary;

    return _MacWindowCard(
      title: 'Account',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              CircleAvatar(
                radius: 24,
                backgroundColor: accent.withValues(alpha: isDark ? 0.22 : 0.12),
                child: Icon(Icons.person_outline, color: accent),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      (user['email'] ?? 'Signed in').toString(),
                      style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 15,
                      ),
                    ),
                    Text(
                      'ID: ${(user['id'] ?? '').toString()}',
                      style: TextStyle(
                        color: theme.colorScheme.onSurface.withValues(
                          alpha: 0.65,
                        ),
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          OutlinedButton.icon(
            onPressed: busy ? null : controller.restoreSession,
            icon: const Icon(Icons.refresh, size: 18),
            label: const Text('Refresh Profile (Test 401 Retry)'),
          ),
          const SizedBox(height: 10),
          FilledButton.tonal(
            onPressed: busy ? null : controller.logout,
            child: const Text('Sign Out'),
          ),
        ],
      ),
    );
  }
}

class _MacWindowCard extends StatelessWidget {
  const _MacWindowCard({required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final cardColor = isDark
        ? const Color(0xFF1C1F26).withValues(alpha: 0.96)
        : Colors.white.withValues(alpha: 0.94);
    final hairline = isDark
        ? const Color(0x24FFFFFF)
        : const Color(0x18000000);

    return Container(
      margin: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: hairline),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.55 : 0.14),
            blurRadius: 32,
            offset: const Offset(0, 14),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: hairline)),
            ),
            child: Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ),
          Padding(padding: const EdgeInsets.all(20), child: child),
        ],
      ),
    );
  }
}