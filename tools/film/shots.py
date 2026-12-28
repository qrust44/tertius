"""The storyboard. @shot(seconds) builds a set and returns what happens at the time t. No words: whatever a shot has to tell must be visible."""
from sets import *
SHOTS = {}
def shot(secs, fps=10, **opt):
    def d(f): SHOTS[f.__name__] = (f, secs, fps, opt); return f
    return d
__import__("sys").modules["shots"] = __import__("sys").modules[__name__]
from days1 import *
from days2 import *
from ends import *
from nights import *
from more import *
