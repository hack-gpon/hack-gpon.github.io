# Usage
## Login and enable


Once you're logged in, a custom menu will be shown and you'll be able to access the linux shell by first typing `system` followed by `shell`:

```console
ONT>enable
#ONT>login
User name:ONTUSER
Password: ****
```

The enable password can be generated using the following form:

{% if include.sha256 -%}
Pick the algorithm that matches the active firmware (see [ONTUSER password](#ontuser-password)).

{% endif -%}
<CigPassword username="ONTUSER"{% if include.sha256 %} sha256{% endif %} />

# Access Full Shell

To access a complete linux shell just type:
```console
#ONT>system
#ONT/system>shell
```

To exit the shell and reach the parent menu type `exit` or `x`, in each menu the `help` command will show how to use the shell
