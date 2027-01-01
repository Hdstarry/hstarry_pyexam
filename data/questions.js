window.QUESTION_BANK = [
  {
    id: "b1", section: "基础题", number: 1, title: "平均身高",
    difficulty: "基础", knowledge: ["列表", "平均值", "遍历"],
    statement: "中小学生每个学期都要体检，要量身高，因为身高可以反映孩子的生长状况。现在，一个班的身高已经量好了，请输出其中超过平均身高的那些身高。\n\n程序输入为一行数据，数据之间以空格分隔，每个数据都是正整数。每个超过平均值的身高按原顺序输出，数后有一个空格。",
    inputHint: "例如：170 168 180 175 160",
    testCases: [{ input: "170 168 180 175 160\n" }],
    answer: `heights = list(map(int, input().split()))
average = sum(heights) / len(heights)
for height in heights:
    if height > average:
        print(height, end=" ")`,
    explanation: "先把整行数据转换为整数列表，再计算所有身高的平均值，最后按原顺序筛选并输出。",
    starter: `heights = list(map(int, input().split()))
`
  },
  {
    id: "b2", section: "基础题", number: 2, title: "字典的增删改查",
    difficulty: "基础", knowledge: ["字典"],
    statement: "建立字典 d，初始包含：\"数学\":101、\"语文\":202、\"英语\":203、\"物理\":204、\"生物\":206。\n\n依次完成：\n（1）添加键值对 \"化学\":205\n（2）将 \"数学\" 对应的值修改为 201\n（3）删除 \"生物\" 对应的键值对\n（4）逐行打印字典全部信息，格式为“键:值”。",
    inputHint: "本题不需要键盘输入。",
testCases: [{ input: "" }],
    answer: `d = {"数学": 101, "语文": 202, "英语": 203,
     "物理": 204, "生物": 206}
d["化学"] = 205
d["数学"] = 201
del d["生物"]
for key, value in d.items():
    print(f"{value}:{key}")`,
    explanation: "字典通过键直接增加、修改、访问和删除；items() 可同时获得键和值。",
    starter: `d = {"数学": 101, "语文": 202, "英语": 203,
     "物理": 204, "生物": 206}
`
  },
  {
    id: "b3", section: "基础题", number: 3, title: "斐波那契数列",
    difficulty: "基础", knowledge: ["列表", "循环", "斐波那契"],
    statement: "从键盘输入项数 n，求斐波那契数列的前 n 项，并放入列表中输出。\n\n约定数列首项为 1，第二项为 1。",
    inputHint: "输入一个正整数，例如：10",
    testCases: [{ input: "10\n" }],
    answer: `n = int(input())
fib = []
for i in range(n):
    if i < 2:
        fib.append(1)
    else:
        fib.append(fib[-1] + fib[-2])
print(fib)`,
    explanation: "第 i 项由前两项相加得到；n <= 2 时直接生成 1。",
    starter: `n = int(input())
`
  },
  {
    id: "b4", section: "基础题", number: 4, title: "最长字符串的长度",
    difficulty: "基础", knowledge: ["字符串", "循环"],
    statement: "第一行输入字符串个数 n，接下来的每行输入一个字符串，输出最长字符串的长度。\n\n注意：字符串前导空格不计算在内。",
    inputHint: "例如：\n3\n   apple\nban\norange",
    testCases: [{ input: "3\n   apple\nban\norange\n" }],
    answer: `n = int(input())
length = 0
for i in range(n):
    s = input().lstrip()
    length = max(length, len(s))
print(length)`,
    explanation: "逐行读取时用 lstrip() 去掉前导空格，再取字符串长度；也可先读入全部字符串后用 max。",
    starter: `n = int(input())
`
  },
  {
    id: "b5", section: "基础题", number: 5, title: "歌咏比赛打分",
    difficulty: "基础", knowledge: ["列表", "排序", "平均值"],
    statement: "歌咏比赛从键盘输入评委分数，各成绩以逗号分隔。去掉一个最高分和一个最低分，其余分数求平均数作为最终成绩。",
    inputHint: "例如：9.5,8.8,9.2,9.7,8.9",
    testCases: [{ input: "9.5,8.8,9.2,9.7,8.9\n" }],
    answer: `scores = list(map(float, input().split(",")))
scores.remove(max(scores))
scores.remove(min(scores))
print(sum(scores) / len(scores))`,
    explanation: "先拆分并转换为浮点数，然后分别删除最大值和最小值，最后计算剩余分数平均数。",
    starter: `scores = list(map(float, input().split(",")))
`
  },
  {
    id: "b6", section: "基础题", number: 6, title: "九九乘法表",
    difficulty: "基础", knowledge: ["双重循环", "格式化输出"],
    statement: "使用双重循环输出九九乘法表。",
    inputHint: "本题不需要键盘输入。",
    testCases: [{ input: "" }],
    answer: `for i in range(1, 10):
    for j in range(1, i + 1):
        print(f"{j}×{i}={i*j}", end="\t")
    print()`,
    explanation: "外层循环控制行 i，内层循环控制列 j，并在每行末尾换行。",
    starter: `for i in range(1, 10):
    pass
`
  },
  {
    id: "b7", section: "基础题", number: 7, title: "计算自然常数 e",
    difficulty: "中等", knowledge: ["循环", "阶乘", "精度"],
    statement: "无理数 e = 1 + 1/1! + 1/2! + 1/3! + …，读入精度值 x。当累加项小于该值时停止累加，输出累加和并保留 5 位小数。",
    inputHint: "例如：0.0001",
    testCases: [{ input: "0.0001\n" }],
    answer: `from math import factorial

x = float(input())
total = 1.0
n = 1
while 1 / factorial(n) >= x:
    total += 1 / factorial(n)
    n += 1
print(f"{total:.5f}")`,
    explanation: "每次累加一项，并判断下一项是否小于精度。计算阶乘时可使用 math.factorial。",
    starter: `from math import factorial

x = float(input())
`
  },
  {
    id: "b8", section: "基础题", number: 8, title: "百鸡问题",
    difficulty: "基础", knowledge: ["枚举", "三重循环"],
    statement: "鸡翁一值钱五，鸡母一值钱三，鸡雏三值钱一。用一百钱买一百只鸡，求鸡翁、鸡母、鸡雏各有多少只。按可能解输出。",
    inputHint: "本题不需要键盘输入。",
    testCases: [{ input: "" }],
    answer: `for cock in range(21):
    for hen in range(34):
        chick = 100 - cock - hen
        if chick >= 0 and chick % 3 == 0:
            if 5*cock + 3*hen + chick//3 == 100:
                print(cock, hen, chick)`,
    explanation: "枚举公鸡和母鸡数量，再由总只数得到小鸡数；同时检查总只数和总价两个约束。",
    starter: `for cock in range(21):
    for hen in range(34):
        pass
`
  },
  {
    id: "b9", section: "基础题", number: 9, title: "按姓氏排序",
    difficulty: "中等", knowledge: ["字符串切片", "排序", "列表"],
    statement: "列表 L 中存放若干姓名（字符串形式），姓在后，名在前，中间以空格分隔，例如：\n[\"Kitty Smit\", \"Wart Kay\", \"Jack Backus\", \"Jim Gold\"]。\n请按姓氏升序排列并输出。",
    inputHint: "可在程序中直接定义姓名列表。",
    testCases: [{ input: "" }],
    answer: `L = ["Kitty Smit", "Wart Kay", "Jack Backus", "Jim Gold"]

L.sort(key=lambda name: name.split()[-1])
for name in L:
    print(name)`,
    explanation: "姓名格式中姓氏是最后一个空格后的部分，因此使用 split()[-1] 作为排序关键字。",
    starter: `L = ["Kitty Smit", "Wart Kay", "Jack Backus", "Jim Gold"]
`
  },
  {
    id: "b10", section: "基础题", number: 10, title: "三位水仙花数",
    difficulty: "基础", knowledge: ["循环", "整除", "幂"],
    statement: "求所有三位水仙花数，并使用列表输出。水仙花数等于其各位数字的立方和。",
    inputHint: "本题不需要键盘输入。",
    testCases: [{ input: "" }],
    answer: `numbers = []
for n in range(100, 1000):
    hundreds = n // 100
    tens = n // 10 % 10
    units = n % 10
    if n == hundreds**3 + tens**3 + units**3:
        numbers.append(n)
print(numbers)`,
    explanation: "枚举 100 到 999 的三位数，拆出百位、十位和个位，再比较立方和。",
    starter: `numbers = []
`
  },
  {
    id: "a1", section: "进阶题", number: 1, title: "区间素数统计",
    difficulty: "中等", knowledge: ["函数", "素数", "区间"],
    statement: "从键盘输入两个正整数。若前一个数大于后一个数，则交换；求这一区间内的所有素数并统计个数，素数放入列表中输出。判断素数必须用子函数实现。",
    inputHint: "例如：20 10",
    testCases: [{ input: "20 10\n" }],
    answer: `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

a, b = map(int, input().split())
if a > b:
    a, b = b, a
primes = [n for n in range(a, b + 1) if is_prime(n)]
print(primes)
print(len(primes))`,
    explanation: "先交换区间端点，再用 is_prime 子函数逐个判断，避免重复区间和重复筛选逻辑。",
    starter: `def is_prime(n):
    pass

`
  },
  {
    id: "a2", section: "进阶题", number: 2, title: "最大公约数与最小公倍数",
    difficulty: "中等", knowledge: ["辗转相除", "函数调用"],
    statement: "从键盘输入两个正整数，使用辗转相除法求最大公约数和最小公倍数。最大公约数和最小公倍数分别用两个函数实现，且最小公倍数函数调用最大公约数函数。",
    inputHint: "例如：12 18",
    testCases: [{ input: "12 18\n" }],
    answer: `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return abs(a * b) // gcd(a, b)

a, b = map(int, input().split())
print(gcd(a, b))
print(lcm(a, b))`,
    explanation: "辗转相除法以余数不断替换原数据；最小公倍数可由 a*b//gcd(a,b) 得到。",
    starter: `def gcd(a, b):
    pass

def lcm(a, b):
    pass
`
  },
  {
    id: "a3", section: "进阶题", number: 3, title: "统计文本字符",
    difficulty: "中等", knowledge: ["文件", "字符分类", "ASCII"],
    statement: "统计给定文本文件 t.txt 中英文字母、空格、数字和其它字符的出现次数。",
    inputHint: "读取工作目录中的 t.txt。",
    testCases: [{ input: "", files: { "t.txt": "Hello 123!\n" } }],
    answer: `from string import ascii_letters, digits

letter_count = space_count = digit_count = other_count = 0
with open("t.txt", "r", encoding="utf-8") as f:
    text = f.read()

for ch in text:
    if ch in ascii_letters:
        letter_count += 1
    elif ch == " ":
        space_count += 1
    elif ch in digits:
        digit_count += 1
    else:
        other_count += 1

print(letter_count, space_count, digit_count, other_count)`,
    explanation: "逐字符判断字符类别。题目中的空格只统计普通空格；换行符应归入其他字符。",
    starter: `letter_count = 0
space_count = 0
digit_count = 0
other_count = 0
`
  },
  {
    id: "a4", section: "进阶题", number: 4, title: "小写字母转大写并写文件",
    difficulty: "基础", knowledge: ["文件", "字符串", "大小写"],
    statement: "将文本文件 t1.txt 中的所有小写字母转换为大写，并将结果写入 t2.txt。",
    inputHint: "读取 t1.txt，输出到 t2.txt。",
    testCases: [{ input: "", files: { "t1.txt": "hello Python 123!\n" }, outputFiles: ["t2.txt"] }],
    answer: `with open("t1.txt", "r", encoding="utf-8") as src:
    text = src.read()

with open("t2.txt", "w", encoding="utf-8") as dst:
    dst.write(text.upper())`,
    explanation: "upper() 会将文本中的英文小写字母转换为大写，同时保留数字、标点和原文件中的其他字符。",
    starter: `with open("t1.txt", "r", encoding="utf-8") as src:
    text = src.read()

# 写入 t2.txt
`
  },
  {
    id: "a5", section: "进阶题", number: 5, title: "按姓氏筛选名单",
    difficulty: "中等", knowledge: ["文件", "字符串", "统计"],
    statement: "给定名单文件 xingming.txt，每行一个姓名。键盘输入指定姓氏，输出所有符合该姓氏的姓名，并统计人数。",
    inputHint: "例如：输入“张”，从 xingming.txt 中筛选姓张的人。",
    testCases: [{ input: "张\n", files: { "xingming.txt": "张三\n李四\n张五\n王小明\n张晨\n" } }],
    answer: `surname = input().strip()
count = 0

with open("xingming.txt", "r", encoding="utf-8") as f:
    for line in f:
        name = line.strip()
        if name and name.startswith(surname):
            print(name)
            count += 1

print(count)`,
    explanation: "逐行读取并去掉换行符，用 startswith 判断姓名是否具有指定姓氏。",
    starter: `surname = input().strip()
count = 0

`
  },
  {
    id: "a6", section: "进阶题", number: 6, title: "学生成绩平均与不及格",
    difficulty: "中等", knowledge: ["文件", "平均值", "筛选"],
    statement: "s1.txt 中每行存放一个学生成绩。编程计算该班平均成绩，并把不及格成绩写入 noPass.txt。",
    inputHint: "读取 s1.txt，写入 noPass.txt。",
    testCases: [{ input: "", files: { "s1.txt": "90\n55\n60\n40\n" }, outputFiles: ["noPass.txt"] }],
    answer: `scores = []
failed = []

with open("s1.txt", "r", encoding="utf-8") as f:
    for line in f:
        if line.strip():
            score = float(line)
            scores.append(score)
            if score < 60:
                failed.append(score)

average = sum(scores) / len(scores) if scores else 0
print(f"{average:.2f}")

with open("noPass.txt", "w", encoding="utf-8") as f:
    for score in failed:
        f.write(str(score) + "\\n")`,
    explanation: "读取时同时保存所有成绩和不及格成绩，避免读文件两次；空班级时平均成绩处理为 0。",
    starter: `scores = []
`
  },
  {
    id: "a7", section: "进阶题", number: 7, title: "分段函数求值",
    difficulty: "进阶", knowledge: ["math", "分支", "异常处理"],
    statement: "根据以下分段函数定义，读入 x 并计算 y。结果保留两位小数；若输入不是数值型数据，输出 'Input Error'。注意使用 math 库。\n\n分段函数：",
    inputHint: "输入一个可以转换为浮点数的值；如果不是数值则输出 Input Error。",
    testCases: [{ input: "4\n" }, { input: "not-a-number\n" }, { input: "-2\n" }],
    answer: `import math

try:
    x = float(input())
except (ValueError, TypeError):
    print("Input Error")
else:
    if x > 0:
        y = math.log(x) + math.sqrt(x)
    else:
        y = 0
    print(f"{y:.2f}")`,
    explanation: "当 x > 0 时，使用 math.log 和 math.sqrt 分别计算 ln(x) 与根号 x；当 x <= 0 时，函数值为 0。",
    starter: `import math

try:
    x = float(input())
except (ValueError, TypeError):
    print("Input Error")
else:
    if x > 0:
        pass
    else:
        pass
    print(f"{y:.2f}")
`
  },
  {
    id: "a8", section: "进阶题", number: 8, title: "闰年输出",
    difficulty: "基础", knowledge: ["函数", "闰年", "格式化"],
    statement: "定义一个判断闰年的函数：参数为年份，是闰年返回 True，否则返回 False。使用该函数输出 1900 到 2020 年（包含两端）中的所有闰年，每行输出 5 个。",
    inputHint: "本题不需要键盘输入。",
    testCases: [{ input: "" }],
    answer: `def is_leap(year):
    return year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)

leaps = [year for year in range(1900, 2021) if is_leap(year)]
for i in range(0, len(leaps), 5):
    print(*leaps[i:i + 5])`,
    explanation: "闰年规则是能被 400 整除，或者能被 4 整除但不能被 100 整除。",
    starter: `def is_leap(year):
    pass

`
  },
  {
    id: "a9", section: "进阶题", number: 9, title: "Person 与 Student 类",
    difficulty: "中等", knowledge: ["面向对象", "继承", "方法重写"],
    statement: "编写 Person 类和 Student 类。\n\nPerson 属性：name、sex、age；构造方法初始化三个属性；hello 方法输出：“您好，我是??，??岁”。\n\nStudent 继承 Person，增加属性 stu_id；构造方法初始化姓名、性别、年龄和学号；重写 hello 方法输出两行：\n“您好，我是??，??岁”\n“我是?生，学号是???”\n\n创建 Person 对象 p1（张三、男、24）和 Student 对象 s1（李四、男、22、202101001），分别调用 hello。",
    inputHint: "本题不需要键盘输入。",
    testCases: [{ input: "" }],
    answer: `class Person:
    def __init__(self, name, sex, age):
        self.name = name
        self.sex = sex
        self.age = age

    def hello(self):
        print(f"您好，我是{self.name}，{self.age}岁")

class Student(Person):
    def __init__(self, name, sex, age, stu_id):
        super().__init__(name, sex, age)
        self.stu_id = stu_id

    def hello(self):
        print(f"您好，我是{self.name}，{self.age}岁")
        print(f"我是{self.sex}生，学号是{self.stu_id}")

p1 = Person("张三", "男", 24)
s1 = Student("李四", "男", 22, "202101001")
p1.hello()
s1.hello()`,
    explanation: "使用 super() 调用父类构造方法初始化公共属性；子类通过重写 hello() 增加学号输出。",
    starter: `class Person:
    pass

class Student(Person):
    pass
`
  },
  {
    id: "a10", section: "进阶题", number: 10, title: "列出 C 盘根目录",
    difficulty: "中等", knowledge: ["os", "文件", "目录遍历"],
    statement: "将 C 盘根目录下的所有子目录名和文件名放入文本文件 croot.txt，每行一个名称；读出 croot.txt 的内容，并逐行显示在屏幕上。",
    inputHint: "在浏览器/Pyodide 中可能无法访问本机 C 盘；桌面 Python 可运行。",
    testCases: [{
      input: "",
      files: { "C:/sample.txt": "fixture\n", "C:/练习目录": "" },
      outputFiles: ["croot.txt"]
    }],
    answer: `import os

names = os.listdir("C:/")

with open("croot.txt", "w", encoding="utf-8") as f:
    for name in names:
        f.write(name + "\\n")

with open("croot.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.rstrip("\\n"))`,
    explanation: "os.listdir(\"C:/\") 返回 C 盘根目录下的直接子项名称；先写文件，再逐行读取并输出。",
    starter: `import os

names = os.listdir("C:/")
`
  }
];
