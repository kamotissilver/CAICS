import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { 
  Smartphone, 
  Globe, 
  Server, 
  Database, 
  Cpu,
  Wifi,
  Brain,
  Activity,
  Cloud,
  Shield,
  Zap
} from 'lucide-react';

interface TierItem {
  name: string;
  description: string;
  icon: any;
  technologies: string[];
  responsibilities: string[];
}

interface ArchitectureTier {
  title: string;
  color: string;
  bgColor: string;
  items: TierItem[];
}

export function SystemArchitecture() {
  const architecture: ArchitectureTier[] = [
    {
      title: 'Client Tier',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      items: [
        {
          name: 'iOS Mobile App',
          description: 'User interface for patients to monitor health',
          icon: Smartphone,
          technologies: [
            'React (Web Prototype)',
            'Swift/SwiftUI (Production)',
            'Tailwind CSS',
            'iOS Design Patterns'
          ],
          responsibilities: [
            'Display vital signs in real-time',
            'Show health trends and charts',
            'Present AI recommendations',
            'Patient registration and login UI',
            'Manual vital signs input forms',
            'Profile management interface',
            'Notifications and alerts'
          ]
        },
        {
          name: 'Raspberry Pi 4',
          description: 'Single-board computer with medical sensors',
          icon: Cpu,
          technologies: [
            'Raspberry Pi 4 Model B',
            'Python/Node.js',
            'MAX30102 (Heart Rate/SpO2)',
            'MLX90614 (Temperature)',
            'BP Monitor Sensor',
            'WiFi/Ethernet Module'
          ],
          responsibilities: [
            'Read vital signs from sensors',
            'Process sensor data locally',
            'Transmit data via WiFi/Ethernet',
            'Handle sensor calibration',
            'Real-time data collection (3-5 sec intervals)',
            'Run edge computing algorithms'
          ]
        }
      ]
    },
    {
      title: 'Web Tier',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      items: [
        {
          name: 'Web Server / CDN',
          description: 'Serves static assets and handles HTTP requests',
          icon: Globe,
          technologies: [
            'Firebase Hosting (Production)',
            'Vercel/Netlify (Alternative)',
            'HTTPS/TLS Encryption',
            'CDN for Static Assets'
          ],
          responsibilities: [
            'Host mobile app/web interface',
            'Serve static resources (CSS, JS, images)',
            'Handle HTTPS requests',
            'SSL/TLS certificate management',
            'Load balancing',
            'DDoS protection'
          ]
        },
        {
          name: 'API Gateway',
          description: 'Routes requests between client and services',
          icon: Zap,
          technologies: [
            'Firebase Cloud Functions',
            'REST API',
            'WebSocket (Real-time)',
            'API Authentication'
          ],
          responsibilities: [
            'Route API requests',
            'Request validation',
            'Rate limiting',
            'API versioning',
            'Request/response transformation',
            'CORS handling'
          ]
        }
      ]
    },
    {
      title: 'Application Tier',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      items: [
        {
          name: 'Authentication Service',
          description: 'Manages user authentication and authorization',
          icon: Shield,
          technologies: [
            'Firebase Authentication',
            'JWT Tokens',
            'OAuth 2.0',
            'Session Management'
          ],
          responsibilities: [
            'Patient registration',
            'Login/logout functionality',
            'Password encryption (bcrypt/SHA-256)',
            'Session token generation',
            'Multi-factor authentication (MFA)',
            'Password reset',
            'Role-based access control (RBAC)'
          ]
        },
        {
          name: 'Vital Signs Processing Service',
          description: 'Processes and validates sensor data',
          icon: Activity,
          technologies: [
            'Firebase Cloud Functions',
            'Node.js/Python',
            'Data Validation Libraries',
            'Real-time Processing'
          ],
          responsibilities: [
            'Receive data from Raspberry Pi',
            'Validate vital sign ranges',
            'Detect anomalies',
            'Calculate averages and trends',
            'Trigger alerts for abnormal readings',
            'Data aggregation',
            'Format data for storage'
          ]
        },
        {
          name: 'AI Recommendation Engine',
          description: 'Generates health insights using Gemini AI',
          icon: Brain,
          technologies: [
            'Google Gemini API',
            'Function Calling',
            'Natural Language Processing',
            'Machine Learning Models'
          ],
          responsibilities: [
            'Analyze vital signs patterns',
            'Generate health recommendations',
            'Provide medical-style summaries',
            'Detect health trends',
            'Risk assessment',
            'Personalized health tips',
            'Emergency detection'
          ]
        },
        {
          name: 'Data Sync Service',
          description: 'Synchronizes data between devices and cloud',
          icon: Cloud,
          technologies: [
            'Firebase Realtime Database',
            'WebSocket',
            'Cloud Functions',
            'Pub/Sub Messaging'
          ],
          responsibilities: [
            'Real-time data synchronization',
            'Offline data caching',
            'Conflict resolution',
            'Data queue management',
            'Push notifications',
            'Background sync'
          ]
        },
        {
          name: 'IoT Device Manager',
          description: 'Manages Raspberry Pi connections and firmware',
          icon: Wifi,
          technologies: [
            'Firebase IoT Core',
            'MQTT Protocol',
            'Device Registry',
            'OTA Updates'
          ],
          responsibilities: [
            'Register/authenticate devices',
            'Monitor device status',
            'Handle device connectivity',
            'Firmware updates (OTA)',
            'Device configuration',
            'Connection quality monitoring'
          ]
        }
      ]
    },
    {
      title: 'Data Tier',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      items: [
        {
          name: 'Cloud Firestore / NoSQL Database',
          description: 'Primary database for patient and vital signs data',
          icon: Database,
          technologies: [
            'Firebase Cloud Firestore',
            'NoSQL Document Database',
            'Real-time Listeners',
            'Offline Persistence'
          ],
          responsibilities: [
            'Store patient profiles',
            'Store vital signs history',
            'Store AI recommendations',
            'Store device configurations',
            'Query patient data',
            'Real-time data updates',
            'Data indexing'
          ]
        },
        {
          name: 'Authentication Database',
          description: 'Stores user credentials and sessions',
          icon: Shield,
          technologies: [
            'Firebase Auth Backend',
            'Encrypted Password Storage',
            'Session Store',
            'Token Blacklist'
          ],
          responsibilities: [
            'Store user credentials (hashed)',
            'Manage session tokens',
            'Store user roles/permissions',
            'Audit logs',
            'Failed login attempts tracking',
            'Password reset tokens'
          ]
        },
        {
          name: 'Time-Series Database',
          description: 'Optimized storage for sensor readings over time',
          icon: Activity,
          technologies: [
            'Firebase Realtime Database',
            'InfluxDB (Alternative)',
            'Time-Series Optimization',
            'Data Retention Policies'
          ],
          responsibilities: [
            'Store high-frequency sensor data',
            'Efficient time-based queries',
            'Data aggregation over time periods',
            'Automatic data retention/cleanup',
            'Generate trend analytics',
            'Support historical comparisons'
          ]
        },
        {
          name: 'File Storage / Blob Storage',
          description: 'Stores files and media',
          icon: Server,
          technologies: [
            'Firebase Cloud Storage',
            'Google Cloud Storage',
            'CDN Integration',
            'Access Control'
          ],
          responsibilities: [
            'Store patient documents',
            'Store medical reports (PDF)',
            'Store profile images',
            'Store exported data',
            'Backup and archival',
            'HIPAA-compliant storage'
          ]
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">System Architecture</h1>
        <p className="text-gray-600">Medical Checkup Assistant - 4-Tier Architecture</p>
      </div>

      {architecture.map((tier, tierIndex) => (
        <Card key={tierIndex} className={`border-2 ${tier.bgColor} border-opacity-50`}>
          <CardHeader className={tier.bgColor}>
            <CardTitle className={`text-2xl ${tier.color} flex items-center gap-2`}>
              <Server className="w-6 h-6" />
              {tier.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              {tier.items.map((item, itemIndex) => (
                <div key={itemIndex} className="bg-white rounded-lg p-5 border border-gray-200">
                  <div className="flex items-start gap-3 mb-4">
                    <div className={`${tier.bgColor} ${tier.color} p-2 rounded-lg`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.description}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Technologies */}
                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-gray-700">Technologies</h4>
                      <ul className="space-y-1">
                        {item.technologies.map((tech, techIndex) => (
                          <li key={techIndex} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className={`${tier.color} mt-1`}>•</span>
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Responsibilities */}
                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-gray-700">Responsibilities</h4>
                      <ul className="space-y-1">
                        {item.responsibilities.map((resp, respIndex) => (
                          <li key={respIndex} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className={`${tier.color} mt-1`}>✓</span>
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Data Flow Diagram */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-xl">Data Flow Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="font-semibold text-blue-700 min-w-[40px]">1.</div>
              <div>
                <span className="font-semibold">Raspberry Pi Sensors → Application Tier:</span>
                <p className="text-gray-600">Vital signs collected every 3-5 seconds via WiFi/Ethernet (MQTT/HTTP)</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <div className="font-semibold text-green-700 min-w-[40px]">2.</div>
              <div>
                <span className="font-semibold">Application Tier → Vital Signs Processing:</span>
                <p className="text-gray-600">Data validated, normalized, and checked for anomalies</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <div className="font-semibold text-purple-700 min-w-[40px]">3.</div>
              <div>
                <span className="font-semibold">Processing → Data Tier:</span>
                <p className="text-gray-600">Validated data stored in Firestore and Time-Series DB</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
              <div className="font-semibold text-orange-700 min-w-[40px]">4.</div>
              <div>
                <span className="font-semibold">Data Tier → Gemini AI:</span>
                <p className="text-gray-600">Historical data analyzed for patterns and recommendations</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <div className="font-semibold text-pink-700 min-w-[40px]">5.</div>
              <div>
                <span className="font-semibold">AI Recommendations → Client Tier:</span>
                <p className="text-gray-600">Real-time updates pushed to mobile app via WebSocket/Firebase</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg">
              <div className="font-semibold text-indigo-700 min-w-[40px]">6.</div>
              <div>
                <span className="font-semibold">Patient Manual Input → Application Tier:</span>
                <p className="text-gray-600">User enters vitals manually through mobile app forms</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Considerations */}
      <Card className="border-2 border-red-200">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-xl text-red-700 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security & Compliance
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">Data Security</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• End-to-end encryption (TLS/SSL)</li>
                <li>• Password hashing (bcrypt)</li>
                <li>• Firebase Security Rules</li>
                <li>�� Row-level security (RLS)</li>
                <li>• API authentication tokens</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Compliance</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• HIPAA compliance requirements</li>
                <li>• GDPR data protection</li>
                <li>• PHI (Protected Health Information)</li>
                <li>• Data retention policies</li>
                <li>• Audit logging</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}