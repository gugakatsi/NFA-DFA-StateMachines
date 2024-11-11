<script>
    let { children } = $props();
</script>

<nav>
    <a href='/'>TreeDebug</a>
    <a href='/about'>About project</a>
</nav>

{@render children()}