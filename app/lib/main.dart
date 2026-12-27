import 'dart:convert';
import 'package:material_ui/material_ui.dart';
import 'package:web_socket_channel/web_socket_channel.dart';

void main() => runApp(const NavDashboardApp());

class NavDashboardApp extends StatefulWidget {
  const NavDashboardApp({super.key});

  @override
  State<NavDashboardApp> createState() => _NavDashboardAppState();
}

class _NavDashboardAppState extends State<NavDashboardApp> {
  WebSocketChannel? _channel;
  String _status = 'Disconnected';
  String _lastReply = 'None yet';

  void _connectAndPing() {
    _channel?.sink.close();
    final channel = WebSocketChannel.connect(
      Uri.parse('ws://localhost:8000/ws/nav/scratch-01'),
    );
    _channel = channel;
    setState(() => _status = 'Connected');

    channel.stream.listen(
      (data) => setState(() => _lastReply = data.toString()),
      onDone: () => setState(() => _status = 'Closed'),
      onError: (err) => setState(() => _status = 'Error: $err'),
    );

    channel.sink.add(jsonEncode({
      'timestamp_ms': DateTime.now().millisecondsSinceEpoch,
      'readings': [
        {'beacon_id': 'NAV-C3-01', 'rssi': -65},
      ],
    }));
  }

  @override
  void dispose() {
    _channel?.sink.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('BLE Nav Dashboard')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Status: $_status'),
              const SizedBox(height: 8),
              ElevatedButton(
                onPressed: _connectAndPing,
                child: const Text('Send Test Window'),
              ),
              const SizedBox(height: 16),
              Text('Last reply: $_lastReply'),
            ],
          ),
        ),
      ),
    );
  }

}
