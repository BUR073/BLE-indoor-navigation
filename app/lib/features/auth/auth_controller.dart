import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'auth_repository.dart';

enum AuthStatus { unauthenticated, loading, authenticated }

class AuthController extends ChangeNotifier {
  AuthController({AuthRepository? repository}) {
    _repository = repository ??
        AuthRepository(
          onSessionExpired: () async {
            _user = null;
            _error = 'Session expired. Sign in again.';
            _status = AuthStatus.unauthenticated;
            notifyListeners();
          },
        );
  }

  late final AuthRepository _repository;

  AuthStatus _status = AuthStatus.unauthenticated;
  Map<String, dynamic>? _user;
  String? _error;

  AuthStatus get status => _status;
  Map<String, dynamic>? get user => _user;
  String? get error => _error;

  Future<void> restoreSession() async {
    _status = AuthStatus.loading;
    _error = null;
    notifyListeners();
    try {
      _user = await _repository.me();
      _status = AuthStatus.authenticated;
    } catch (_) {
      _user = null;
      _status = AuthStatus.unauthenticated;
    }
    notifyListeners();
  }

  Future<void> submit({
    required bool isRegister,
    required String email,
    required String password,
  }) async {
    _status = AuthStatus.loading;
    _error = null;
    notifyListeners();

    try {
      if (isRegister) {
        await _repository.register(email: email.trim(), password: password);
      } else {
        await _repository.login(email: email.trim(), password: password);
      }
      _user = await _repository.me();
      _status = AuthStatus.authenticated;
    } on DioException catch (e) {
      debugPrint(
        'DIO ERR type=${e.type} '
            'uri=${e.requestOptions.uri} '
            'err=${e.error} '
            'msg=${e.message}',
      );
      final detail = e.response?.data;
      if (detail is Map && detail['detail'] != null) {
        _error = detail['detail'].toString();
      } else {
        _error = e.error?.toString() ?? e.message ?? 'Request failed';
      }
      _status = AuthStatus.unauthenticated;
    } catch (e, st) {
      debugPrint('AUTH ERR $e\n$st');
      _error = e.toString();
      _status = AuthStatus.unauthenticated;
    }}

  Future<void> logout() async {
    _status = AuthStatus.loading;
    notifyListeners();
    await _repository.logout();
    _user = null;
    _error = null;
    _status = AuthStatus.unauthenticated;
    notifyListeners();
  }
}