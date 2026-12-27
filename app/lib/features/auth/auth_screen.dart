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
    return AnimatedBuilder(
      animation: widget.controller,
      builder: (context, _) {
        final c = widget.controller;
        return Scaffold(
          body: Container(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [Color(0xFFEFF3FA), Color(0xFFF7F7FA), Color(0xFFECEEF5)],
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

    return _MacWindowCard(
      title: _isRegister ? 'Create Apple-Style Account' : 'Sign In',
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
                color: const Color(0x18FF3B30),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                widget.controller.error!,
                style: const TextStyle(color: Color(0xFFD70015), fontSize: 13),
              ),
            ),
          ],
          const SizedBox(height: 18),
          FilledButton(
            onPressed: busy ? null : _onSubmit,
            style: FilledButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 12),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
            child: busy
                ? const SizedBox(
              width: 18,
              height: 18,
              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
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

    return _MacWindowCard(
      title: 'Account',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              const CircleAvatar(
                radius: 24,
                backgroundColor: Color(0x180A84FF),
                child: Icon(Icons.person_outline, color: Color(0xFF0A84FF)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      (user['email'] ?? 'Signed in').toString(),
                      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                    ),
                    Text(
                      'ID: ${(user['id'] ?? '').toString()}',
                      style: const TextStyle(color: Colors.black54, fontSize: 12),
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
    return Container(
      margin: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0x22000000)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x14000000),
            blurRadius: 28,
            offset: Offset(0, 12),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            decoration: const BoxDecoration(
              border: Border(bottom: BorderSide(color: Color(0x14000000))),
            ),
            child: Row(
              children: [
                const _TrafficDot(color: Color(0xFFFF5F56)),
                const SizedBox(width: 7),
                const _TrafficDot(color: Color(0xFFFFBD2E)),
                const SizedBox(width: 7),
                const _TrafficDot(color: Color(0xFF27C93F)),
                const Spacer(),
                Text(
                  title,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                ),
                const Spacer(),
                const SizedBox(width: 48),
              ],
            ),
          ),
          Padding(padding: const EdgeInsets.all(20), child: child),
        ],
      ),
    );
  }
}

class _TrafficDot extends StatelessWidget {
  const _TrafficDot({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 11,
      height: 11,
      decoration: BoxDecoration(color: color, shape: BoxShape.circle),
    );
  }
}