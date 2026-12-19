export const PY_STORE = `import threading

class Node:
    def __init__(self, name):
        self.name, self.data = name, {}      # student -> (grade, version)

class Follower(Node):
    def apply(self, student, grade, v):
        if v > self.data.get(student, (None, 0))[1]:
            self.data[student] = (grade, v)

class Leader(Node):
    def __init__(self, followers, lag=0.0):
        super().__init__("leader")
        self.followers, self.lag, self.version = followers, lag, 0

    def write(self, student, grade):
        self.version += 1
        self.data[student] = (grade, self.version)
        for f in self.followers:                 # replicate
            delay = self.lag if f.name == "follower2" else 0.1
            threading.Timer(delay, f.apply, (student, grade, self.version)).start()
        return self.version`

export const PY_RUN = `f1, f2 = Follower("follower1"), Follower("follower2")
leader = Leader([f1, f2], lag=3.0)              # Break it: 3s lag

leader.data = {"ST-101": (87, 0)}               # made-up data
f1.data = dict(leader.data); f2.data = dict(leader.data)

my_v = leader.write("ST-101", 95)
print("follower2:", f2.data["ST-101"][0])       # 87  -> stale read!

def read(student, node, my_version=0):          # Fix: read-your-writes
    grade, v = node.data[student]
    if v < my_version:
        grade, v = leader.data[student]         # go to the leader
    return grade

print("RYW:", read("ST-101", f2, my_v))         # 95`

export const DOCKER_COMPOSE = `services:
  leader:
    build: .
    environment: [ROLE=leader]
    ports: ["8000:8000"]
  follower1:
    build: .
    environment: [ROLE=follower, LEADER=http://leader:8000]
  follower2:
    build: .
    environment: [ROLE=follower, LEADER=http://leader:8000]
    cap_add: [NET_ADMIN]            # needed to add lag`

export const DOCKER_LAG = `docker compose up -d
# Break it: add 3s lag on follower2
docker compose exec follower2 tc qdisc add dev eth0 root netem delay 3000ms
# Fix lag later
docker compose exec follower2 tc qdisc del dev eth0 root`

export const SAMPLE_ROWS = [
  { id: 'ST-101', name: 'سارة', course: 'CS-301', grade: 87, v: 0 },
  { id: 'ST-102', name: 'خالد', course: 'CS-301', grade: 78, v: 0 },
  { id: 'ST-103', name: 'نورة', course: 'CS-301', grade: 91, v: 0 },
]

export const SAMPLE_JSON = `{ "student_id": "ST-101", "course": "CS-301", "grade": 87, "version": 0 }`

export const SAMPLE_LOG = [
  { t: '10:00:00.000', c: 'text-[#ffd37a]', s: 'WRITE  leader     ST-101 = 95   v1' },
  { t: '10:00:00.104', c: 'text-[#b7a9ff]', s: 'REPL   follower1  ST-101 = 95   v1   +0.10s' },
  { t: '10:00:00.900', c: 'text-[#ff8f94]', s: 'READ   follower2  ST-101 = 87   v0   STALE (leader=95)' },
  { t: '10:00:03.002', c: 'text-[#b7a9ff]', s: 'REPL   follower2  ST-101 = 95   v1   +3.00s' },
  { t: '10:00:04.200', c: 'text-[#7ee2b8]', s: 'READ   follower2→leader ST-101 = 95 v1 FRESH (RYW)' },
]
