import 'package:flutter/material.dart';
import 'core/macos_theme.dart';
import 'features/auth/auth_controller.dart';
import 'features/auth/auth_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const AuthApp());
}

class AuthApp extends StatefulWidget {
  const AuthApp({super.key});

  @override
  State<AuthApp> createState() => _AuthAppState();
}

class _AuthAppState extends State<AuthApp> {
  final _controller = AuthController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Auth',
      debugShowCheckedModeBanner: false,
      theme: buildMacOsTheme(),
      darkTheme: buildMacOsDarkTheme(),
      themeMode: ThemeMode.dark,
      home: AuthGateScreen(controller: _controller),
    );
  }
}