<script lang="ts">
import { CastHelper, StringHelper } from '@oinone/kunlun-shared';
import { DEFAULT_PREFIX } from '@oinone/kunlun-theme';
import { OioForm, type OioFormInstance, OioSpin } from '@oinone/kunlun-vue-ui-antd';
import {
  OioFormProps,
  PropRecordHelper,
  useInjectOioDefaultFormContext,
  useProviderOioDefaultFormContext
} from '@oinone/kunlun-vue-ui-common';
import { DslRenderDefinition, useInjectMetaContext, useProviderMetaContext } from '@oinone/kunlun-vue-widget';
import { computed, createVNode, defineComponent, onMounted, type PropType, ref, type VNode } from 'vue';
import { defaultFlexResolve } from '../../tags/resolve/helper';
import { FormBizStyle } from '../../typing';
import { ManualWidget } from '../mixin';

/**
 * 表单 loading 遮罩。
 * 只读取 loadingState.value，loading 切换时仅该组件重渲染；
 * 避免把 loading 作为 DefaultForm 的渲染属性导致整棵字段子树重绘。
 */
const DefaultFormLoadingMask = defineComponent({
  name: 'DefaultFormLoadingMask',
  props: {
    loadingState: {
      type: Object as PropType<{ value: boolean } | undefined>,
      default: undefined
    }
  },
  setup(props) {
    return () => {
      if (!props.loadingState?.value) {
        return null;
      }
      return createVNode('div', { class: 'default-form-loading-mask' }, [createVNode(OioSpin, { loading: true })]);
    };
  }
});

export default defineComponent({
  name: 'DefaultForm',
  mixins: [ManualWidget],
  components: {
    OioForm
  },
  inheritAttrs: false,
  props: {
    ...OioFormProps,
    template: {
      type: Object as PropType<DslRenderDefinition>
    },
    inline: {
      type: Boolean,
      default: undefined
    },
    setFormInstance: {
      type: Function as PropType<(instance: OioFormInstance | undefined) => void>
    },
    formData: {
      type: Object,
      default: () => {}
    },
    loadingState: {
      type: Object as PropType<{ value: boolean } | undefined>,
      default: undefined
    },
    bizStyle: {
      type: String as PropType<FormBizStyle>
    }
  },
  setup(props) {
    const origin = ref<HTMLElement>();
    const formRef = ref<OioFormInstance>();
    const metaContext = useInjectMetaContext();
    const formContext = useInjectOioDefaultFormContext();

    useProviderMetaContext({
      ...metaContext,
      inline: computed(() => {
        if (props.inline != null) {
          return props.inline;
        }
        return metaContext.inline.value;
      })
    });

    useProviderOioDefaultFormContext({
      ...formContext,
      getTriggerContainer: (triggerNode) => {
        if (formContext.getTriggerContainer) {
          return formContext.getTriggerContainer(triggerNode);
        }
        if (origin.value) {
          return origin.value;
        }
        return triggerNode.parentNode || document.body;
      }
    });

    onMounted(() => {
      props.setFormInstance?.(formRef.value);
    });

    return {
      origin,
      formRef
    };
  },
  render() {
    const { template, bizStyle } = this;
    const { default: defaultSlot } = PropRecordHelper.collectionSlots(this.$slots, [
      {
        origin: 'default',
        isNotNull: true
      }
    ]);
    const defaultChildren = defaultFlexResolve(template, defaultSlot);

    const classNames = [`${DEFAULT_PREFIX}-default-form`];
    if (bizStyle === FormBizStyle.WORD) {
      classNames.push(`${DEFAULT_PREFIX}-default-word-form`);
    }

    const formProps: Record<string, unknown> = {
      ...PropRecordHelper.convert(OioFormProps, CastHelper.cast(this)),
      ref: 'formRef',
      wrapperClassName: StringHelper.append([`${DEFAULT_PREFIX}-default-form-wrapper`], this.wrapperClassName).join(' ')
    };
    if (this.loadingState) {
      // 保留 OioSpin 包装结构（表单布局依赖），但 loading 由独立遮罩驱动，避免表单整体重渲染。
      formProps.loading = false;
    }

    const children: VNode[] = [createVNode(OioForm, formProps, { default: () => defaultChildren })];
    if (this.loadingState) {
      children.push(createVNode(DefaultFormLoadingMask, { loadingState: this.loadingState }));
    }

    return createVNode(
      'div',
      {
        ...PropRecordHelper.collectionBasicProps(this.$attrs, classNames),
        ref: 'origin'
      },
      children
    );
  }
});
</script>
<style lang="scss">
.oio-default-form .default-form-loading-mask {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.45);

  .oio-spin-loading {
    height: 32px;
    width: 32px;
  }
}
</style>
